import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'buzzer',
  group: 'sound',
  order: 10,
  box: { x: -18, y: -48, width: 96, height: 96 },
  plugs: true,
  uses: ['sound', 'write', 'pwm'],
  pins: [
    { id: 'minus', x: 0, y: 0, kind: 'passive' },
    { id: 'plus', x: 60, y: 0, kind: 'passive' },
  ],
  wireColor: '#A62B78',
};
