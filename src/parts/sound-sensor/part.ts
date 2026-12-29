import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'sound-sensor',
  group: 'sensor',
  order: 30,
  box: { x: -34, y: -262, width: 128, height: 268 },
  plugs: true,
  pins: row([
    ['ao', 'signal', { name: 'analog', optional: true }],
    ['gnd', 'ground'],
    ['vcc', 'power'],
    ['do', 'signal', { name: 'digital', optional: true }],
  ]),
  uses: ['read', 'analog'],
  settings: [{ id: 'active', default: 'HIGH', options: [{ value: 'HIGH' }, { value: 'LOW' }] }],
  controls: [
    { id: 'level', kind: 'slider', min: 0, max: 100, default: 5, unit: '%' },
    { id: 'clap', kind: 'press', default: 0 },
  ],
  wireColor: '#A62B78',
};
