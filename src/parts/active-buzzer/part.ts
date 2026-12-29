import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'active-buzzer',
  group: 'sound',
  order: 20,
  box: { x: -18, y: -48, width: 96, height: 96 },
  plugs: true,
  pins: [
    { id: 'minus', x: 0, y: 0, kind: 'passive' },
    { id: 'plus', x: 60, y: 0, kind: 'passive' },
  ],
  uses: ['write'],
  wireColor: '#A62B78',
};
