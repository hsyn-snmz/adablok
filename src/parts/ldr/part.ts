import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'ldr',
  group: 'analog',
  order: 30,
  box: { x: -8, y: -82, width: 56, height: 86 },
  plugs: true,
  pins: row(
    [
      ['a', 'passive', { name: 'end' }],
      ['b', 'passive', { name: 'end' }],
    ],
    { step: 40 },
  ),
  uses: ['analog'],
  controls: [{ id: 'light', kind: 'slider', min: 0, max: 100, default: 60, unit: '%' }],
  wireColor: '#B45C00',
};
