import type { Box } from '@parts/types';

export interface Seen extends Box {
  /** A breadboard or an Arduino is large and says little, so it may be covered before other parts are. */
  board: boolean;
}
export interface Place {
  left: number;
  top: number;
}

const GAP = 12;
const EDGE = 8;
/** Room at the top for the button that changes the view, and at the right for the buttons of the 3D view. */
const TOP = 68;
const RIGHT = 64;
/** Pixels that count as much as moving one pixel away from the part. */
const PER_STEP = 14;
/** Another place must be this much better before an open box moves there. */
const STAY = 9000;

/** Finds a place for the controls of `part` where they hide as little of the circuit as possible. */
export function placeControls(
  part: Box,
  others: readonly Seen[],
  size: { width: number; height: number },
  area: { width: number; height: number },
  /** The number of the place where the box is now. */
  now: number | null,
): Place & { index: number } {
  const middle = { x: part.x + part.width / 2, y: part.y + part.height / 2 };
  const lefts = [part.x + part.width + GAP, part.x - size.width - GAP, middle.x - size.width / 2];
  const inside = {
    left: (x: number) => Math.max(EDGE, Math.min(x, area.width - RIGHT - size.width)),
    top: (y: number) =>
      Math.max(EDGE, Math.max(Math.min(TOP, area.height - size.height), Math.min(y, area.height - size.height - EDGE))),
  };
  const [beside, before, centre] = lefts as [number, number, number];
  const wanted: [x: number, y: number][] = [
    [beside, part.y],
    [before, part.y],
    [centre, part.y - size.height - GAP],
    [centre, part.y + part.height + GAP],
    [0, 0],
    [Infinity, 0],
    [0, Infinity],
    [Infinity, Infinity],
  ];
  const hides = ({ left, top }: Place, box: Box, room: number) =>
    Math.max(0, Math.min(left + size.width, box.x + box.width + room) - Math.max(left, box.x - room)) *
    Math.max(0, Math.min(top + size.height, box.y + box.height + room) - Math.max(top, box.y - room));
  const places = wanted.map(([x, y], index) => {
    const place = { left: inside.left(x), top: inside.top(y) };
    const away = Math.hypot(place.left + size.width / 2 - middle.x, place.top + size.height / 2 - middle.y);
    // The light of a lamp is seen around it.
    const hidden = others.reduce((sum, box) => sum + (box.board ? 0.12 : 6) * hides(place, box, box.board ? 0 : 14), 0);
    return { ...place, index, cost: away * PER_STEP + hidden + 6 * hides(place, part, 0) };
  });
  const best = places.reduce((least, place) => (place.cost < least.cost ? place : least));
  const current = now === null ? undefined : places[now];
  const { left, top, index } = current && current.cost < best.cost + STAY ? current : best;
  return { left, top, index };
}
