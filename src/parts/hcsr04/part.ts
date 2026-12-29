import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'hcsr04',
  group: 'sensor',
  order: 10,
  box: { x: -148, y: -182, width: 356, height: 188 },
  plugs: true,
  pins: row([
    ['vcc', 'power'],
    ['trig', 'signal'],
    ['echo', 'signal'],
    ['gnd', 'ground'],
  ]),
  uses: ['write', 'read'],
  controls: [{ id: 'distance', kind: 'slider', min: 2, max: 400, default: 50, unit: 'cm' }],
  wireColor: '#0B7A6B',
};
