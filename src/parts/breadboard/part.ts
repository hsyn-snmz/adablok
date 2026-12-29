import { BREADBOARD_SIZE, HOLES } from '@shared/circuit/breadboard';
import type { PartDef } from '../types';

const strips = new Map<string, string[]>();
for (const hole of HOLES) strips.set(hole.strip, [...(strips.get(hole.strip) ?? []), hole.id]);

export const part: PartDef = {
  id: 'breadboard',
  group: 'basic',
  order: 40,
  box: { x: 0, y: 0, ...BREADBOARD_SIZE },
  plugs: false,
  pins: HOLES.map(({ id, x, y }) => ({ id, x, y, kind: 'passive' })),
  joined: [...strips.values()],
};
