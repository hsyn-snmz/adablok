import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'soil',
  group: 'analog',
  order: 50,
  box: { x: -50, y: -14, width: 160, height: 320 },
  plugs: false,
  pins: row(
    [
      ['vcc', 'power'],
      ['gnd', 'ground'],
      ['ao', 'signal', { name: 'analog' }],
    ],
    { exit: 'up' },
  ),
  uses: ['analog'],
  controls: [{ id: 'moisture', kind: 'slider', min: 0, max: 100, default: 30, unit: '%' }],
  wireColor: '#17794A',
};
