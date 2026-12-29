import type { PinDef, PinKind } from '../types';

type Pin = [id: string, kind: PinKind, more?: Partial<PinDef>];

/** Pins next to each other, as far apart as the holes of a breadboard. */
export const row = (
  pins: Pin[],
  place: { x?: number; y?: number; step?: number; exit?: 'up' | 'down' } = {},
): PinDef[] =>
  pins.map(([id, kind, more], index) => ({
    id,
    x: (place.x ?? 0) + index * (place.step ?? 20),
    y: place.y ?? 0,
    kind,
    ...(place.exit ? { exit: place.exit } : {}),
    ...more,
  }));
