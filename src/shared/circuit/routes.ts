import { partDef, pinDef } from '@parts/registry';
import type { Box } from '@parts/types';
import type { Circuit, PartInstance, WireEnd } from '../project-schema';
import { isBoard } from './board';
import { partBox, pinPosition, rotate, type Point } from './geometry';

type Direction = Point;
const UP: Direction = { x: 0, y: -1 };
const DOWN: Direction = { x: 0, y: 1 };
const LEFT: Direction = { x: -1, y: 0 };
const RIGHT: Direction = { x: 1, y: 0 };
const EXITS = { up: UP, down: DOWN, left: LEFT, right: RIGHT };

/** A wire goes straight on for this long before its first corner at a pin. */
const STUB = 24;
/** The first corner at a pin of a controller board lies at least this far outside the board. */
const BOARD_GAP = 14;
/** Distance of a wire to a part it goes around. */
const MARGIN = 22;
/** Distance between wires that run side by side, and how many places next to each other are tried. */
const LANE = 14;
const LANES = 9;
/** How many ways are kept for every wire before the other wires are looked at. */
const WAYS = 24;
const FIRST_WAYS = 6;
/** How often every wire looks for its way. */
const ROUNDS = 3;

/** What makes a way worse, in pixels of extra length. */
const COST = {
  corner: 40,
  crossing: 45,
  /** For lying on another wire: once, and for every pixel. */
  together: 60,
  togetherLength: 5,
  /** For every pixel over a big part, over a small one and along the rows of a breadboard. */
  big: 20,
  small: 1.5,
  alongBreadboard: 0.4,
  /** For leaving a hole along the breadboard. */
  alongHole: 150,
  /** For taking another way while a part is being moved. */
  change: 150,
};

/** The way a wire leaves a leg: away from the body of the part. */
function exitOf(part: PartInstance, pin: string): { direction: Direction; stub: number } {
  if (part.type === 'breadboard') return { direction: rotate(DOWN, part.rotation), stub: 0 };
  const { box, pins } = partDef(part.type);
  const local = pins.find((item) => item.id === pin) ?? { x: 0, y: 0 };
  const fixed = pinDef(part.type, pin)?.exit;
  if (fixed) {
    const edge = {
      up: local.y - box.y,
      down: box.y + box.height - local.y,
      left: local.x - box.x,
      right: box.x + box.width - local.x,
    }[fixed];
    const stub = isBoard(part.type) ? Math.max(STUB, edge + BOARD_GAP) : STUB;
    return { direction: rotate(EXITS[fixed], part.rotation), stub };
  }
  // The edge of the outline that is closest to the leg.
  const edges: [number, Direction][] = [
    [local.y - box.y, UP],
    [box.y + box.height - local.y, DOWN],
    [local.x - box.x, { x: -1, y: 0 }],
    [box.x + box.width - local.x, { x: 1, y: 0 }],
  ];
  const [, direction] = edges.reduce((a, b) => (b[0] < a[0] ? b : a));
  return { direction: rotate(direction, part.rotation), stub: STUB };
}

/** A horizontal or vertical piece: its place across, and where it begins and ends along its own direction. */
interface Piece {
  upright: boolean;
  at: number;
  low: number;
  high: number;
}

/** The pieces of the wires that are already there, sorted by their place so that the near ones are found quickly. */
interface Laid {
  upright: Piece[];
  flat: Piece[];
}
const byPlace = (a: Piece, b: Piece): number => a.at - b.at;
const layOut = (pieces: Piece[]): Laid => ({
  upright: pieces.filter((piece) => piece.upright).sort(byPlace),
  flat: pieces.filter((piece) => !piece.upright).sort(byPlace),
});
function firstAbove(pieces: Piece[], place: number): number {
  let low = 0;
  let high = pieces.length;
  while (low < high) {
    const half = (low + high) >> 1;
    if (pieces[half]!.at > place) high = half;
    else low = half + 1;
  }
  return low;
}

interface Ground {
  big: Box[];
  small: Box[];
  breadboards: { box: Box; upright: boolean }[];
}

/** Length of a piece that lies inside a box. */
function insideLength({ upright, at, low, high }: Piece, box: Box): number {
  const [across, acrossSize, along, alongSize] = upright
    ? [box.x, box.width, box.y, box.height]
    : [box.y, box.height, box.x, box.width];
  if (at < across || at > across + acrossSize) return 0;
  return Math.max(0, Math.min(high, along + alongSize) - Math.max(low, along));
}

function pieceCost(upright: boolean, at: number, from: number, to: number, ground: Ground, laid: Laid): number {
  if (Math.abs(from - to) < 0.01) return 0;
  const piece: Piece = { upright, at, low: Math.min(from, to), high: Math.max(from, to) };
  let cost = piece.high - piece.low;
  for (const box of ground.big) cost += insideLength(piece, box) * COST.big;
  for (const box of ground.small) cost += insideLength(piece, box) * COST.small;
  for (const board of ground.breadboards) {
    if (board.upright === upright) cost += insideLength(piece, board.box) * COST.alongBreadboard;
  }
  const beside = upright ? laid.upright : laid.flat;
  for (let i = firstAbove(beside, at - LANE + 2); i < beside.length && beside[i]!.at < at + LANE - 2; i++) {
    const common = Math.min(piece.high, beside[i]!.high) - Math.max(piece.low, beside[i]!.low);
    if (common > 0) cost += COST.together + common * COST.togetherLength;
  }
  const across = upright ? laid.flat : laid.upright;
  for (let i = firstAbove(across, piece.low - 5); i < across.length && across[i]!.at < piece.high + 5; i++) {
    if (at > across[i]!.low - 5 && at < across[i]!.high + 5) cost += COST.crossing;
  }
  return cost;
}

function piecesOf(points: Point[]): Piece[] {
  return points.slice(1).map((b, index) => {
    const a = points[index]!;
    const upright = Math.abs(a.x - b.x) < 0.01;
    return upright
      ? { upright, at: a.x, low: Math.min(a.y, b.y), high: Math.max(a.y, b.y) }
      : { upright, at: a.y, low: Math.min(a.x, b.x), high: Math.max(a.x, b.x) };
  });
}

/** Leaves out points that are no corners. */
function tidy(points: Point[]): Point[] {
  const result: Point[] = [];
  const same = (a: number, b: number) => Math.abs(a - b) < 0.01;
  for (const point of points) {
    const last = result.at(-1);
    if (last && same(last.x, point.x) && same(last.y, point.y)) continue;
    const before = result.at(-2);
    if (
      last &&
      before &&
      ((same(before.x, last.x) && same(last.x, point.x)) || (same(before.y, last.y) && same(last.y, point.y)))
    ) {
      result.pop();
    }
    result.push(point);
  }
  return result;
}

interface RouteEnd {
  point: Point;
  direction: Direction;
  stub: number;
}

/** A line on which a wire may run, and the free places next to it for other wires, the best first. */
interface Track {
  name: string;
  place: number;
  places: number[];
}
const fixed = (place: number): Track => ({ name: 'own', place, places: [place] });
const LANES_AWAY = Array.from({ length: LANES }, (_, lane) => lane * LANE);
/** Away from a part in the direction of `sign`. */
const away = (name: string, place: number, sign: number): Track => ({
  name,
  place,
  places: LANES_AWAY.map((distance) => place + sign * distance),
});
/** Between two parts: to both sides. */
const middle = (place: number): Track => ({
  name: 'middle',
  place,
  places: LANES_AWAY.flatMap((_, lane) =>
    lane === 0 ? [place] : [place + (lane * LANE) / 2, place - (lane * LANE) / 2],
  ),
});

/** A kind of way with its tracks; `points` draws it for one place on every track. */
interface Way {
  tracks: Track[];
  points: (places: number[]) => Point[];
  cost: number;
}

/** The best ways of a wire as if it were alone. */
function waysOf(from: RouteEnd, to: RouteEnd, ground: Ground): Way[] {
  const p = from.point;
  const q = to.point;
  const around = [...ground.big, ...ground.breadboards.map((board) => board.box)];
  const xs = [middle((p.x + q.x) / 2)];
  const ys = [middle((p.y + q.y) / 2)];
  for (const [index, box] of around.entries()) {
    xs.push(away(`${index}-`, box.x - MARGIN, -1), away(`${index}+`, box.x + box.width + MARGIN, 1));
    ys.push(away(`${index}-`, box.y - MARGIN, -1), away(`${index}+`, box.y + box.height + MARGIN, 1));
  }
  const isUpright = (end: RouteEnd) => Math.abs(end.direction.y) > 0.5;

  /** Tracks on which the first corner of an end may lie. */
  const corners = (end: RouteEnd): Track[] => {
    const [start, sign, all] = isUpright(end) ? [end.point.y, end.direction.y, ys] : [end.point.x, end.direction.x, xs];
    if (end.stub === 0) return [fixed(start), ...all];
    const first = start + sign * end.stub;
    const beyond = all
      .map(({ name, place, places }) => ({ name, place, places: places.filter((item) => (item - first) * sign >= 0) }))
      .filter(({ place }) => (place - first) * sign > 0);
    return [away('pin', first, sign), ...beyond];
  };
  const starts = corners(from);
  const ends = corners(to);
  const upright = isUpright(from);

  const ways: Way[] = [];
  const nothing = layOut([]);
  const add = (tracks: Track[], points: Way['points']) => {
    const drawn = points(tracks.map((track) => track.place));
    const last = ways.length < WAYS ? Infinity : ways[WAYS - 1]!.cost;
    if (lengthOf(drawn) >= last) return;
    const cost = costOf(drawn, from, to, ground, nothing, last);
    if (cost >= last) return;
    ways.splice(ways.findLastIndex((way) => way.cost <= cost) + 1, 0, { tracks, points, cost });
    if (ways.length > WAYS) ways.pop();
  };

  if (upright !== isUpright(to)) {
    // Out of one pin, across and straight into the other one.
    for (const start of starts) {
      for (const end of ends) {
        add([start, end], ([a, b]) =>
          upright
            ? [p, { x: p.x, y: a! }, { x: b!, y: a! }, { x: b!, y: q.y }, q]
            : [p, { x: a!, y: p.y }, { x: a!, y: b! }, { x: q.x, y: b! }, q],
        );
      }
    }
    return ways;
  }

  const [pAcross, qAcross] = upright ? [p.x, q.x] : [p.y, q.y];
  const point = (across: number, along: number): Point => (upright ? { x: across, y: along } : { x: along, y: across });
  // Out of one pin, across and into the other one.
  for (const [end, start] of [
    ...starts.map((track) => ['a', track] as const),
    ...ends.map((track) => ['b', track] as const),
  ]) {
    const fits = (at: RouteEnd, place: number) => {
      const [own, sign] = upright ? [at.point.y, at.direction.y] : [at.point.x, at.direction.x];
      return at.stub === 0 || (place - own) * sign >= at.stub;
    };
    const places = start.places.filter((place) => fits(from, place) && fits(to, place));
    if (places[0] !== undefined) {
      add([{ name: `${end}${start.name}`, place: places[0], places }], ([a]) => [
        p,
        point(pAcross, a!),
        point(qAcross, a!),
        q,
      ]);
    }
  }
  // The same with a piece along the way in between.
  for (const start of starts) {
    for (const end of ends) {
      if (start.place === end.place) continue;
      for (const between of upright ? xs : ys) {
        add([start, between, end], ([a, b, c]) => [
          p,
          point(pAcross, a!),
          point(b!, a!),
          point(b!, c!),
          point(qAcross, c!),
          q,
        ]);
      }
    }
  }
  return ways;
}

const lengthOf = (points: Point[]): number =>
  points
    .slice(1)
    .reduce((sum, b, index) => sum + Math.abs(b.x - points[index]!.x) + Math.abs(b.y - points[index]!.y), 0);

/** What a way costs; stops counting above `limit`. */
function costOf(points: Point[], from: RouteEnd, to: RouteEnd, ground: Ground, laid: Laid, limit: number): number {
  let cost = 0;
  let before: boolean | undefined;
  let start = points[0]!;
  const last = points.length - 1;
  for (let i = 1; i <= last; i++) {
    const end = points[i]!;
    const upright = Math.abs(start.x - end.x) < 0.01;
    if (upright && Math.abs(start.y - end.y) < 0.01) continue;
    if (before !== undefined && before !== upright) cost += COST.corner;
    before = upright;
    let a = upright ? start.y : start.x;
    let b = upright ? end.y : end.x;
    // The short piece next to a pin may touch its own part.
    if (i === 1) a += Math.sign(b - a) * from.stub;
    if (i === last) b -= Math.sign(b - a) * to.stub;
    cost += pieceCost(upright, upright ? start.x : start.y, a, b, ground, laid);
    if (cost >= limit) return cost;
    start = end;
  }
  const tidied = tidy(points);
  const along = (end: RouteEnd, a: Point, b: Point) =>
    end.stub === 0 && (Math.abs(end.direction.y) > 0.5 ? Math.abs(a.y - b.y) : Math.abs(a.x - b.x)) < 0.01;
  if (along(from, tidied[0]!, tidied[1]!)) cost += COST.alongHole;
  if (along(to, tidied.at(-1)!, tidied.at(-2)!)) cost += COST.alongHole;
  return cost;
}

/** The way a wire took: its tracks and how far it lies from each. Still means something when parts have moved. */
interface Choice {
  way: string;
  shifts: number[];
}
const nameOf = (way: Way): string => way.tracks.map((track) => track.name).join(' ');

/**
 * Chooses among the ways of a wire and moves each piece to a free place next to the wires that are already laid.
 * The way it had before stays unless another one is clearly better.
 */
function layWire(
  { from, to, ways }: { from: RouteEnd; to: RouteEnd; ways: Way[] },
  ground: Ground,
  laid: Laid,
  before?: Choice,
): { points: Point[]; choice?: Choice } {
  let best: { points: Point[]; choice?: Choice } = { points: [from.point, to.point] };
  let bestCost = Infinity;
  let bestAlone = 0;
  const old = before && ways.find((way) => nameOf(way) === before.way);
  const tried = old ? [old, ...ways.filter((item) => item !== old)] : ways;
  for (const [index, way] of tried.entries()) {
    // Other wires only make it worse.
    if (way.cost >= bestCost) continue;
    // The first ways are enough when one of them hardly meets another wire.
    if (index >= FIRST_WAYS && bestCost - bestAlone < COST.together) break;
    const places = way.tracks.map((track, index) => track.place + ((way === old && before?.shifts[index]) || 0));
    let cost = costOf(way.points(places), from, to, ground, laid, Infinity);
    const good = way === old ? way.cost + COST.change : way.cost + 0.01;
    for (let round = 0; round < 2 && cost > good; round++) {
      for (const [number, track] of way.tracks.entries()) {
        for (const place of track.places) {
          const kept = places[number]!;
          if (place === kept) continue;
          places[number] = place;
          const other = costOf(way.points(places), from, to, ground, laid, cost);
          if (other < cost - 0.01) cost = other;
          else places[number] = kept;
        }
      }
    }
    if (way === old) cost -= COST.change;
    if (cost < bestCost - 0.01) {
      bestCost = cost;
      bestAlone = way.cost;
      const shifts = way.tracks.map((track, index) => places[index]! - track.place);
      best = { points: tidy(way.points(places)), choice: { way: nameOf(way), shifts } };
    }
  }
  return best;
}

/** Big parts are gone around, small ones only where it costs little. Breadboards are meant to be crossed. */
function groundOf(circuit: Circuit): Ground {
  const ground: Ground = { big: [], small: [], breadboards: [] };
  for (const part of circuit.parts) {
    const box = partBox(part);
    if (part.type === 'breadboard') ground.breadboards.push({ box, upright: part.rotation % 180 !== 0 });
    else if (!partDef(part.type).plugs || isBoard(part.type)) ground.big.push(box);
    else ground.small.push(box);
  }
  return ground;
}

function endOf(circuit: Circuit, end: WireEnd): RouteEnd | undefined {
  const part = circuit.parts.find((item) => item.id === end.part);
  return part && { point: pinPosition(part, end.pin), ...exitOf(part, end.pin) };
}

/** Path of a wire that is still being pulled; `laid` are the paths of the wires that are already there. */
export function wirePoints(
  circuit: Circuit,
  from: WireEnd,
  to: WireEnd | Point,
  laid: ReadonlyMap<string, Point[]> = new Map(),
): Point[] {
  const start = endOf(circuit, from);
  const end = 'part' in to ? endOf(circuit, to) : { point: to, direction: UP, stub: 0 };
  if (!start || !end) return [];
  // A wire that has just been started has no length yet.
  if (lengthOf([start.point, end.point]) < 0.01) return [start.point, end.point];
  const ground = groundOf(circuit);
  return layWire(
    { from: start, to: end, ways: waysOf(start, end, ground) },
    ground,
    layOut([...laid.values()].flatMap(piecesOf)),
  ).points;
}

export interface WireLayout {
  paths: Map<string, Point[]>;
  /** The way of every wire, in the order in which they were laid. */
  choices: Map<string, Choice>;
}

/**
 * Lays all wires. Short wires come first; then each one looks again for a better way between the others.
 * With the layout from before a part was moved, the wires keep their ways as long as those are good.
 */
export function layWires(circuit: Circuit, before?: WireLayout): WireLayout {
  const ground = groundOf(circuit);
  const jobs = circuit.wires.flatMap((wire) => {
    const from = endOf(circuit, wire.from);
    const to = endOf(circuit, wire.to);
    if (!from || !to) return [];
    const ways = waysOf(from, to, ground);
    const length = lengthOf([from.point, to.point]);
    return [{ id: wire.id, from, to, ways, length, points: [] as Point[], pieces: [] as Piece[] }];
  });
  const ranks = new Map([...(before?.choices.keys() ?? [])].map((id, index) => [id, index]));
  const order = [...jobs].sort((a, b) => (ranks.get(a.id) ?? 0) - (ranks.get(b.id) ?? 0) || a.length - b.length);
  const choices = new Map<string, Choice>();
  for (let round = 0; round < (before ? 1 : ROUNDS); round++) {
    let changed = false;
    for (const job of order) {
      const laid = layOut(order.flatMap((other) => (other === job ? [] : other.pieces)));
      const { points, choice } = layWire(job, ground, laid, before?.choices.get(job.id));
      if (choice) choices.set(job.id, choice);
      if (JSON.stringify(points) === JSON.stringify(job.points)) continue;
      changed = true;
      job.points = points;
      job.pieces = piecesOf(points);
    }
    if (!changed) break;
  }
  return { paths: new Map(jobs.map((job) => [job.id, job.points])), choices };
}

const known = new WeakMap<Circuit, Map<string, Point[]>>();
/** Paths of all wires; remembered, because the pages with small pictures show many circuits at once. */
export function allWirePoints(circuit: Circuit): Map<string, Point[]> {
  let paths = known.get(circuit);
  if (!paths) known.set(circuit, (paths = layWires(circuit).paths));
  return paths;
}
