import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'resistor',
  group: 'basic',
  order: 20,
  box: { x: -4, y: -14, width: 108, height: 28 },
  plugs: true,
  pins: [
    { id: 'a', x: 0, y: 0, kind: 'passive', name: 'end' },
    { id: 'b', x: 100, y: 0, kind: 'passive', name: 'end' },
  ],
  settings: [
    {
      id: 'ohms',
      default: 330,
      options: [
        { value: 100, text: '100 Ω' },
        { value: 220, text: '220 Ω' },
        { value: 330, text: '330 Ω' },
        { value: 1000, text: '1 kΩ' },
        { value: 2000, text: '2 kΩ' },
        { value: 10000, text: '10 kΩ' },
      ],
    },
  ],
};
