import { CurvePath, LineCurve, QuadraticBezierCurve, Vector2, Vector3 } from 'three';
import { WIRE_RADIUS as R } from '@parts/common/heights';
import { partDef } from '@parts/registry';
import type { Point } from '@shared/circuit/geometry';
import { pinPosition } from '@shared/circuit/geometry';
import { allWirePoints } from '@shared/circuit/routes';
import type { Circuit } from '@shared/project-schema';
import { endAt, type PlacedEnd, type PlacedPart, type Solid } from './place';

/** Distance between the points of a wire. */
const STEP = 4;
const CORNER = 13;
/** A wire keeps the height of its pin for this long. */
const HOLD: Record<PlacedEnd['kind'], number> = { hole: 0, socket: 10, pin: 34, screw: 14, cable: 22, leg: 0, foot: 0 };
/** Close to its end a wire may touch the part that it belongs to. */
const OWN = 34;
/** A wire rises and falls over this many points. */
const SLOPE = 5;

export interface LaidWire {
  id: string;
  color: string;
  points: Vector3[];
  ends: [LaidEnd, LaidEnd];
}
export interface LaidEnd extends PlacedEnd {
  part: string;
  /** The pin itself, and the direction in which the wire leaves it. */
  at: Vector3;
  away: Vector2;
}

/** Points at equal distances along the way, with rounded corners. */
function along(points: Point[]): Vector2[] {
  const corners = points.map(({ x, y }) => new Vector2(x, y));
  const path = new CurvePath<Vector2>();
  let from = corners[0]!;
  for (let i = 1; i < corners.length; i++) {
    const here = corners[i]!;
    const next = corners[i + 1];
    const cut = next ? Math.min(CORNER, here.distanceTo(corners[i - 1]!) / 2, here.distanceTo(next) / 2) : 0;
    const to = here.clone().add(corners[i - 1]!.clone().sub(here).setLength(cut));
    if (from.distanceTo(to) > 0.01) path.add(new LineCurve(from, to));
    if (!next || cut < 0.01) {
      from = here;
      continue;
    }
    from = here.clone().add(next.clone().sub(here).setLength(cut));
    path.add(new QuadraticBezierCurve(to, here, from));
  }
  return path.getSpacedPoints(Math.max(6, Math.round(path.getLength() / STEP)));
}

/** Room beside a leg, and how long before it a wire begins to turn aside. */
const BESIDE = 9;
const ASIDE = 28;
interface Leg extends Point {
  /** The middle of its part; a wire passes on the other side. */
  middle: Point;
}
/** Legs of upright parts. A wire can go over a flat part, but only around these. */
function legsOf(placed: PlacedPart[]): Leg[] {
  return placed
    .filter(({ stands }) => stands)
    .flatMap(({ part }) => {
      const legs = partDef(part.type).pins.map((pin) => pinPosition(part, pin.id));
      const middle = {
        x: legs.reduce((sum, { x }) => sum + x, 0) / legs.length,
        y: legs.reduce((sum, { y }) => sum + y, 0) / legs.length,
      };
      return legs.map((leg) => ({ ...leg, middle }));
    });
}
/** Leads a wire around the legs that stand in its way. */
function around(points: Vector2[], legs: Leg[]): Vector2[] {
  const last = points.length - 1;
  const moved = points.map((point) => point.clone());
  for (const leg of legs) {
    let nearest = 0;
    let distance = Infinity;
    points.forEach((point, index) => {
      const now = Math.hypot(point.x - leg.x, point.y - leg.y);
      if (now < distance) [nearest, distance] = [index, now];
    });
    // The ends stay where they are.
    if (distance >= BESIDE || nearest < 3 || nearest > last - 3) continue;
    const along = points[nearest + 1]!.clone()
      .sub(points[nearest - 1]!)
      .normalize();
    const side = new Vector2(-along.y, along.x);
    const off = side.dot(new Vector2(points[nearest]!.x - leg.x, points[nearest]!.y - leg.y));
    const outside = side.dot(new Vector2(leg.x - leg.middle.x, leg.y - leg.middle.y)) < 0 ? -1 : 1;
    const way = Math.abs(off) > 2 ? Math.sign(off) : outside;
    const shift = way * BESIDE - off;
    points.forEach((point, index) => {
      const far = point.distanceTo(points[nearest]!);
      const room = Math.min(1, Math.min(index, last - index) / 4);
      if (far < ASIDE) moved[index]!.addScaledVector(side, shift * room * Math.cos((far / ASIDE) * (Math.PI / 2)) ** 2);
    });
  }
  return moved;
}

const CELL = 40;
/** Finds the things near a place without looking at all of them. */
class Grid<T> {
  private readonly cells = new Map<string, T[]>();
  private put(i: number, j: number, item: T) {
    const key = `${i},${j}`;
    const cell = this.cells.get(key);
    if (cell) cell.push(item);
    else this.cells.set(key, [item]);
  }
  add(item: T, x0: number, z0: number, x1 = x0, z1 = z0): void {
    for (let i = Math.floor((x0 - 2 * R) / CELL); i <= Math.floor((x1 + 2 * R) / CELL); i++)
      for (let j = Math.floor((z0 - 2 * R) / CELL); j <= Math.floor((z1 + 2 * R) / CELL); j++) this.put(i, j, item);
  }
  near(x: number, z: number): readonly T[] {
    return this.cells.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) ?? [];
  }
}

/** Lays the wires along their ways of the drawing, on top of whatever lies below them. Each goes over those before it. */
export function layWires3d(circuit: Circuit, placed: PlacedPart[], solids: Solid[]): LaidWire[] {
  const ways = allWirePoints(circuit);
  const parts = new Map(placed.map((item) => [item.part.id, item]));
  const bodies = new Grid<Solid>();
  for (const solid of solids) {
    const { min, max } = solid.box;
    bodies.add(solid, min.x, min.z, max.x, max.z);
  }
  const laid = new Grid<Vector3>();
  const legs = legsOf(placed);

  return circuit.wires.flatMap((wire): LaidWire[] => {
    const way = ways.get(wire.id);
    const from = parts.get(wire.from.part);
    const to = parts.get(wire.to.part);
    if (!way || way.length < 2 || !from || !to) return [];
    const flat = around(along(way), legs);
    const last = flat.length - 1;
    const lengths = flat.map((_, index) => index * (flat[0]!.distanceTo(flat[1]!) || STEP));
    const total = lengths[last]!;
    const endOf = (part: PlacedPart, pin: string, at: Vector2, next: Vector2): LaidEnd => {
      const end = endAt(part, pin);
      return { ...end, part: part.part.id, at: new Vector3(at.x, end.y, at.y), away: next.clone().sub(at).normalize() };
    };
    const ends: [LaidEnd, LaidEnd] = [
      endOf(from, wire.from.pin, flat[0]!, flat[1]!),
      endOf(to, wire.to.pin, flat[last]!, flat[last - 1]!),
    ];
    const heldAt = (end: LaidEnd) => end.y + (end.kind === 'socket' ? 14 : 0);

    /** The lowest free height at a place, from `least` on. */
    const free = ({ x, y: z }: Vector2, index: number, least: number): number => {
      const taken: [low: number, high: number][] = [];
      for (const { part, box } of bodies.near(x, z)) {
        if (x < box.min.x - R || x > box.max.x + R || z < box.min.z - R || z > box.max.z + R) continue;
        const own =
          (part === ends[0].part && ends[0].kind !== 'hole' && lengths[index]! < OWN) ||
          (part === ends[1].part && ends[1].kind !== 'hole' && total - lengths[index]! < OWN);
        if (!own) taken.push([box.min.y - R, box.max.y + R]);
      }
      for (const other of laid.near(x, z))
        if (Math.hypot(other.x - x, other.z - z) < 2 * R) taken.push([other.y - 2 * R, other.y + 2 * R]);
      let height = least;
      for (const [low, high] of taken.sort((a, b) => a[0] - b[0]))
        if (height > low + 0.01 && height < high) height = high;
      return height;
    };
    const need = flat.map((point, index) => {
      const held = ends.filter(
        (end, side) => (side === 0 ? lengths[index]! : total - lengths[index]!) < HOLD[end.kind],
      );
      return free(point, index, Math.max(R, ...held.map(heldAt)));
    });
    const at = (list: number[], index: number) => list[Math.min(last, Math.max(0, index))]!;
    const soften = () => {
      const wide = need.map((_, index) => {
        let most = 0;
        for (let k = -SLOPE; k <= SLOPE; k++) most = Math.max(most, at(need, index + k));
        return most;
      });
      return wide.map((_, index) => {
        let [sum, weight] = [0, 0];
        for (let k = -SLOPE; k <= SLOPE; k++) {
          const share = Math.exp(-(k * k) / 9);
          sum += share * at(wide, index + k);
          weight += share;
        }
        return Math.max(sum / weight, need[index]!);
      });
    };
    let heights = soften();
    // On its way up or down a wire can meet something that was above or below it before.
    for (let round = 0; round < 4; round++) {
      let met = false;
      flat.forEach((point, index) => {
        const height = free(point, index, heights[index]!);
        if (height <= heights[index]! + 0.5) return;
        need[index] = height;
        met = true;
      });
      if (!met) break;
      heights = soften();
    }
    const line = flat.map((point, index) => new Vector3(point.x, heights[index], point.y));
    for (const point of line) laid.add(point, point.x, point.z);

    // Ends in a breadboard bend down into their hole.
    const dive = (point: Vector3, ground: number) => [
      new Vector3(point.x, ground - 6, point.z),
      new Vector3(point.x, Math.max(ground + 2, point.y - 5), point.z),
    ];
    let points = line;
    if (ends[0].kind === 'hole') points = [...dive(line[0]!, ends[0].y), ...points.slice(1)];
    if (ends[1].kind === 'hole') points = [...points.slice(0, -1), ...dive(line[last]!, ends[1].y).reverse()];
    return [{ id: wire.id, color: wire.color, points, ends }];
  });
}
