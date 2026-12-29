import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'rain',
  group: 'analog',
  order: 70,
  box: { x: -54, y: -4, width: 148, height: 338 },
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
  controls: [{ id: 'wet', kind: 'slider', min: 0, max: 100, default: 0, unit: '%' }],
  wireColor: '#2C62D6',
};
