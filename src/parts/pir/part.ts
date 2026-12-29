import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'pir',
  group: 'sensor',
  order: 55,
  box: { x: -52, y: -178, width: 144, height: 184 },
  plugs: true,
  pins: row([
    ['vcc', 'power'],
    ['out', 'signal'],
    ['gnd', 'ground'],
  ]),
  uses: ['read'],
  controls: [{ id: 'motion', kind: 'press', default: 0 }],
  wireColor: '#A62B78',
};
