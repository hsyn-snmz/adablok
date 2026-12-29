import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'button',
  group: 'basic',
  order: 30,
  box: { x: -9, y: -6, width: 58, height: 72 },
  plugs: true,
  uses: ['read'],
  // Each vertical pair of legs is one terminal.
  pins: [
    { id: 'a1', x: 0, y: 0, kind: 'passive', name: 'left' },
    { id: 'b1', x: 40, y: 0, kind: 'passive', name: 'right' },
    { id: 'a2', x: 0, y: 60, kind: 'passive', name: 'left' },
    { id: 'b2', x: 40, y: 60, kind: 'passive', name: 'right' },
  ],
  joined: [
    ['a1', 'a2'],
    ['b1', 'b2'],
  ],
  contacts: [
    ['a1', 'b1'],
    ['a2', 'b2'],
    ['a1', 'b2'],
    ['a2', 'b1'],
  ],
  controls: [{ id: 'pressed', kind: 'press', default: 0 }],
  wireColor: '#0B7A6B',
};
