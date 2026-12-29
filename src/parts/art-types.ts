import type { FC } from 'react';

/** What the simulation shows on a part, for example `{ brightness: 0.4 }`. */
export type LiveState = Readonly<Record<string, unknown>>;
export interface ArtProps {
  props: Readonly<Record<string, string | number | boolean>>;
  state: LiveState;
}
export type PartArt = FC<ArtProps>;

export const num = (value: unknown, fallback = 0): number => (typeof value === 'number' ? value : fallback);
