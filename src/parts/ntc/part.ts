import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'ntc',
  group: 'analog',
  order: 40,
  box: { x: -6, y: -72, width: 52, height: 76 },
  plugs: true,
  pins: row(
    [
      ['a', 'passive', { name: 'end' }],
      ['b', 'passive', { name: 'end' }],
    ],
    { step: 40 },
  ),
  uses: ['analog'],
  controls: [{ id: 'temperature', kind: 'slider', min: -20, max: 100, default: 25, unit: '°C' }],
  settings: [
    {
      id: 'beta',
      default: 3950,
      options: [
        { value: 3435, text: 'B 3435' },
        { value: 3950, text: 'B 3950' },
      ],
    },
  ],
  wireColor: '#D3302F',
};
