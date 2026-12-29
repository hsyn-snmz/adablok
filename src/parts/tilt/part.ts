import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'tilt',
  group: 'sensor',
  order: 57,
  box: { x: -34, y: -226, width: 108, height: 232 },
  plugs: true,
  pins: row([
    ['vcc', 'power'],
    ['gnd', 'ground'],
    ['do', 'signal'],
  ]),
  uses: ['read'],
  settings: [{ id: 'active', default: 'HIGH', options: [{ value: 'HIGH' }, { value: 'LOW' }] }],
  controls: [{ id: 'tilted', kind: 'toggle', default: 0 }],
  wireColor: '#7A3FC4',
};
