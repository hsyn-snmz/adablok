import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'obstacle-sensor',
  group: 'sensor',
  order: 50,
  box: { x: -34, y: -256, width: 108, height: 262 },
  plugs: true,
  pins: row([
    ['vcc', 'power'],
    ['gnd', 'ground'],
    ['out', 'signal'],
  ]),
  uses: ['read'],
  settings: [{ id: 'active', default: 'LOW', options: [{ value: 'HIGH' }, { value: 'LOW' }] }],
  controls: [{ id: 'obstacle', kind: 'toggle', default: 0 }],
  wireColor: '#C84B05',
};
