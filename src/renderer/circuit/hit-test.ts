import { partDef, pinsOf } from '@parts/registry';
import type { Box, PinDef } from '@parts/types';
import { isBoard } from '@shared/circuit/board';
import { HOLES, HOLES_BY_ID } from '@shared/circuit/breadboard';
import {
  coveredHoles,
  partBox,
  pinPosition,
  rotate,
  seatedLegs,
  usedHoles,
  type Point,
} from '@shared/circuit/geometry';
import type { Circuit, PartInstance, WireEnd } from '@shared/project-schema';

const REACH = 11;

/** Nearest free hole in the same row, because one hole takes only one leg. */
function freeHoleBeside(board: PartInstance, hole: string, used: Set<string>, point: Point): WireEnd | null {
  const strip = HOLES_BY_ID.get(hole)?.strip;
  const free = HOLES.filter((item) => item.strip === strip && !used.has(`${board.id}:${item.id}`))
    .map((item) => {
      const place = pinPosition(board, item.id);
      return { item, distance: Math.hypot(place.x - point.x, place.y - point.y) };
    })
    .sort((a, b) => a.distance - b.distance)[0];
  return free ? { part: board.id, pin: free.item.id } : null;
}

/** Area of a board pin before the board is turned: from the edge of the board to the end of the printed name. */
export function pinColumn(type: string, pin: PinDef): Box {
  const { box, plugs } = partDef(type);
  const name = plugs ? 24 : 44;
  if (pin.exit === 'left') return { x: pin.x - 34, y: pin.y - 10, width: 44, height: 20 };
  if (pin.exit === 'right') return { x: pin.x - 10, y: pin.y - 10, width: box.x + box.width - pin.x + 10, height: 20 };
  const down = pin.exit === 'down';
  const top = down ? pin.y - name : box.y;
  const bottom = down ? box.y + box.height : pin.y + name;
  return { x: pin.x - 10, y: top, width: 20, height: bottom - top };
}

const inside = (box: Box, { x, y }: Point) =>
  x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;

/** The pins of a board are small and close together, so their printed names count too. */
function boardPinAt(circuit: Circuit, point: Point): WireEnd | null {
  for (const part of circuit.parts) {
    if (!isBoard(part.type)) continue;
    const local = rotate({ x: point.x - part.x, y: point.y - part.y }, (360 - part.rotation) % 360);
    const pin = partDef(part.type).pins.find((item) => inside(pinColumn(part.type, item), local));
    if (!pin) continue;
    const hidden = circuit.parts.some(
      (other) => other !== part && other.type !== 'breadboard' && inside(partBox(other), point),
    );
    if (!hidden) return { part: part.id, pin: pin.id };
  }
  return null;
}

export interface EndHit {
  end: WireEnd;
  /** What the pointer is on; differs from `end` when that hole is taken. */
  under: WireEnd;
  /** The pointer is not on the pin itself but beside it, for example on its printed name. */
  wide: boolean;
}

/** Finds the leg or hole under the pointer. `reach` grows while a wire is pulled, so ends attract it. */
export function hitEnd(circuit: Circuit, point: Point, reach = REACH, exceptWire?: WireEnd): EndHit | null {
  const legs = seatedLegs(circuit);
  const used = usedHoles(circuit);
  const covered = coveredHoles(circuit);
  let best: { end: WireEnd; distance: number } | null = null;
  const consider = (end: WireEnd, place: Point, limit: number) => {
    const distance = Math.hypot(place.x - point.x, place.y - point.y);
    if (distance <= limit && (!best || distance < best.distance - 0.5)) best = { end, distance };
  };
  for (const part of circuit.parts) {
    if (part.type === 'breadboard') continue;
    for (const pin of pinsOf(part)) consider({ part: part.id, pin: pin.id }, pinPosition(part, pin.id), reach);
  }
  for (const part of circuit.parts) {
    if (part.type !== 'breadboard') continue;
    for (const hole of HOLES)
      if (!covered.has(`${part.id}:${hole.id}`))
        consider({ part: part.id, pin: hole.id }, pinPosition(part, hole.id), Math.min(reach, 14));
  }
  const direct = best as { end: WireEnd } | null;
  const under = direct?.end ?? boardPinAt(circuit, point);
  if (!under) return null;
  const wide = !direct;
  const hole = legs.get(`${under.part}:${under.pin}`) ?? under;
  const board = circuit.parts.find((part) => part.id === hole.part)!;
  if (board.type !== 'breadboard') return { end: under, under, wide };
  if (exceptWire && exceptWire.part === hole.part && exceptWire.pin === hole.pin) return { end: hole, under, wide };
  if (!used.has(`${hole.part}:${hole.pin}`)) return { end: hole, under, wide };
  const free = freeHoleBeside(board, hole.pin, used, point);
  return free && { end: free, under, wide };
}

/** The drawing that lies on top under the pointer. */
export interface Drawing {
  kind: 'part' | 'wire';
  id: string;
}

/**
 * Whether a click takes the end, to pull a wire from it, or the drawing that lies there. Parts and wires hide the holes
 * below them, so only the own legs of a part and the pins under a plug can be taken through a drawing.
 */
export function takesEnd(circuit: Circuit, hit: EndHit, over: Drawing | null): boolean {
  const typeOf = (id: string) => circuit.parts.find((part) => part.id === id)?.type;
  if (over?.kind === 'wire')
    return !hit.wide && hit.end.pin === hit.under.pin && typeOf(hit.under.part) !== 'breadboard';
  if (over && typeOf(over.id) !== 'breadboard') return hit.under.part === over.id;
  return true;
}
