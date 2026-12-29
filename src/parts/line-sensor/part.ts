import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'line-sensor',
  group: 'sensor',
  order: 40,
  box: { x: -34, y: -196, width: 108, height: 202 },
  plugs: true,
  pins: row([
    ['vcc', 'power'],
    ['gnd', 'ground'],
    ['out', 'signal'],
  ]),
  uses: ['read'],
  settings: [{ id: 'active', default: 'HIGH', options: [{ value: 'HIGH' }, { value: 'LOW' }] }],
  controls: [{ id: 'line', kind: 'toggle', default: 0 }],
  wireColor: '#17794A',
};
