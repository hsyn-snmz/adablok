import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'led',
  group: 'basic',
  order: 10,
  box: { x: -8, y: -118, width: 57, height: 122 },
  plugs: true,
  uses: ['write', 'pwm'],
  pins: [
    { id: 'cathode', x: 0, y: 0, kind: 'passive' },
    { id: 'anode', x: 40, y: 0, kind: 'passive' },
  ],
  settings: [
    {
      id: 'color',
      default: 'red',
      options: [
        { value: 'red', swatch: '#E8332A' },
        { value: 'yellow', swatch: '#F7B90F' },
        { value: 'green', swatch: '#22A654' },
        { value: 'blue', swatch: '#2B66E0' },
      ],
    },
  ],
  wireColor: '#C84B05',
};
