import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'potentiometer',
  group: 'analog',
  order: 10,
  box: { x: -26, y: -148, width: 132, height: 154 },
  plugs: true,
  pins: row(
    [
      ['a', 'passive'],
      ['middle', 'passive'],
      ['b', 'passive'],
    ],
    { step: 40 },
  ),
  uses: ['analog'],
  controls: [{ id: 'turn', kind: 'slider', min: 0, max: 100, default: 50, unit: '%' }],
  wireColor: '#0B7A6B',
};
