import { partDef, pinDef } from '@parts/registry';
import type { Box } from '@parts/types';
import type { Circuit, PartInstance, WireEnd } from '../project-schema';
import { HOLE, HOLES } from './breadboard';

export interface Point {
  x: number;
  y: number;
}

/** Turns a point around the origin of a part. */
export function rotate({ x, y }: Point, rotation: number): Point {
  switch (rotation) {
    case 90:
      return { x: -y, y: x };
    case 180:
      return { x: -x, y: -y };
    case 270:
      return { x: y, y: -x };
    default:
      return { x, y };
  }
}

type Placed = Pick<PartInstance, 'type' | 'x' | 'y' | 'rotation'>;

export function pinPosition(part: Placed, pin: string): Point {
  const local = pinDef(part.type, pin);
  if (!local) return { x: part.x, y: part.y };
  const turned = rotate(local, part.rotation);
  return { x: part.x + turned.x, y: part.y + turned.y };
}

export function endPosition(circuit: Circuit, end: WireEnd): Point | undefined {
  const part = circuit.parts.find((item) => item.id === end.part);
  return part && pinPosition(part, end.pin);
}

/** Outline of a placed part. */
export function partBox(part: Placed): Box {
  const { box } = partDef(part.type);
  const a = rotate(box, part.rotation);
  const b = rotate({ x: box.x + box.width, y: box.y + box.height }, part.rotation);
  return {
    x: part.x + Math.min(a.x, b.x),
    y: part.y + Math.min(a.y, b.y),
    width: Math.abs(a.x - b.x),
    height: Math.abs(a.y - b.y),
  };
}

export const overlaps = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

const key = (board: string, hole: string) => `${board}:${hole}`;

/** Breadboard hole under every leg that is plugged in, by `part:pin`. */
export function seatedLegs(circuit: Circuit): Map<string, WireEnd> {
  const byPlace = new Map<string, WireEnd>();
  for (const board of circuit.parts) {
    if (board.type !== 'breadboard') continue;
    for (const hole of HOLES) {
      const { x, y } = pinPosition(board, hole.id);
      byPlace.set(`${Math.round(x)},${Math.round(y)}`, { part: board.id, pin: hole.id });
    }
  }
  const legs = new Map<string, WireEnd>();
  if (byPlace.size === 0) return legs;
  for (const part of circuit.parts) {
    const def = partDef(part.type);
    if (!def.plugs) continue;
    const holes = def.pins.map((pin) => {
      const { x, y } = pinPosition(part, pin.id);
      return byPlace.get(`${Math.round(x)},${Math.round(y)}`);
    });
    // A part is either plugged in with all legs or not at all.
    if (holes.every((hole) => hole !== undefined)) {
      def.pins.forEach((pin, index) => legs.set(key(part.id, pin.id), holes[index]!));
    }
  }
  return legs;
}

/** Holes that lie under a plugged-in board such as the Nano, without those of its own legs, as `board:hole`. */
export function coveredHoles(circuit: Circuit, except: ReadonlySet<string> = new Set()): Set<string> {
  const covered = new Set<string>();
  const covering = circuit.parts.filter((part) => {
    const { controller, plugs } = partDef(part.type);
    return controller && plugs && !except.has(part.id);
  });
  if (covering.length === 0) return covered;
  const legs = seatedLegs(circuit);
  for (const part of covering) {
    const own = partDef(part.type).pins.map((pin) => legs.get(key(part.id, pin.id)));
    if (!own[0]) continue;
    const mine = new Set(own.map((hole) => hole && key(hole.part, hole.pin)));
    const board = circuit.parts.find((item) => item.id === own[0]!.part)!;
    for (const hole of holesUnder(board, part)) if (!mine.has(key(board.id, hole))) covered.add(key(board.id, hole));
  }
  return covered;
}
const holesUnder = (board: PartInstance, part: PartInstance): string[] => {
  const box = partBox(part);
  return HOLES.filter((hole) => overlaps({ ...pinPosition(board, hole.id), width: 0.1, height: 0.1 }, box)).map(
    (hole) => hole.id,
  );
};

/** Holes that already hold a leg or a wire or are covered, as `board:hole`. */
export function usedHoles(circuit: Circuit, except: ReadonlySet<string> = new Set()): Set<string> {
  const used = coveredHoles(circuit, except);
  for (const [leg, hole] of seatedLegs(circuit)) {
    if (!except.has(leg.slice(0, leg.indexOf(':')))) used.add(key(hole.part, hole.pin));
  }
  for (const wire of circuit.wires) {
    for (const end of [wire.from, wire.to]) used.add(key(end.part, end.pin));
  }
  return used;
}

export interface Seat {
  x: number;
  y: number;
  board: string;
  holes: { x: number; y: number; free: boolean }[];
  fits: boolean;
}

/**
 * Looks for the holes under a part that is held over a breadboard.
 * Returns undefined when it is not over one; the part can then lie anywhere.
 */
export function findSeat(circuit: Circuit, part: PartInstance): Seat | undefined {
  const def = partDef(part.type);
  if (!def.plugs) return undefined;
  const first = pinPosition(part, def.pins[0]!.id);
  const others = def.pins.map((pin) => pinPosition(part, pin.id));
  const used = usedHoles(circuit, new Set([part.id]));

  for (const board of [...circuit.parts].reverse()) {
    if (board.type !== 'breadboard') continue;
    const holes = HOLES.map((hole) => ({ hole, ...pinPosition(board, hole.id) }));
    const byPlace = new Map(holes.map((item) => [`${Math.round(item.x)},${Math.round(item.y)}`, item]));
    // The nearest hole of the first leg can leave another leg between two holes, so its neighbours are tried too.
    const candidates = holes
      .map((item) => ({ item, distance: Math.hypot(item.x - first.x, item.y - first.y) }))
      .filter(({ distance }) => distance <= HOLE * 1.6)
      .sort((a, b) => a.distance - b.distance);
    for (const { item } of candidates) {
      const dx = item.x - first.x;
      const dy = item.y - first.y;
      const found = others.map((pin) => byPlace.get(`${Math.round(pin.x + dx)},${Math.round(pin.y + dy)}`));
      if (!found.every((hole) => hole !== undefined)) continue;
      const seatHoles = found.map((hole) => ({ x: hole.x, y: hole.y, free: !used.has(key(board.id, hole.hole.id)) }));
      return {
        x: part.x + dx,
        y: part.y + dy,
        board: board.id,
        holes: seatHoles,
        // Nothing can stand under a board.
        fits:
          seatHoles.every((hole) => hole.free) &&
          !(
            def.controller &&
            holesUnder(board, { ...part, x: part.x + dx, y: part.y + dy }).some((hole) => used.has(key(board.id, hole)))
          ),
      };
    }
    // Legs over the board but not over holes: the part cannot stay here.
    if (others.some((pin) => overlaps({ ...pin, width: 0.1, height: 0.1 }, partBox(board)))) {
      return { x: part.x, y: part.y, board: board.id, holes: [], fits: false };
    }
  }
  return undefined;
}

/** Parts that are plugged into the given breadboard. */
export function partsOnBoard(circuit: Circuit, board: string): Set<string> {
  const parts = new Set<string>();
  for (const [leg, hole] of seatedLegs(circuit)) if (hole.part === board) parts.add(leg.slice(0, leg.indexOf(':')));
  return parts;
}
