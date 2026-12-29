import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'water',
  group: 'analog',
  order: 60,
  box: { x: -60, y: -14, width: 160, height: 430 },
  plugs: false,
  pins: row(
    [
      ['s', 'signal'],
      ['vcc', 'power'],
      ['gnd', 'ground'],
    ],
    { exit: 'up' },
  ),
  uses: ['analog'],
  controls: [{ id: 'level', kind: 'slider', min: 0, max: 100, default: 0, unit: '%' }],
  wireColor: '#2C62D6',
};
