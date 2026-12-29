import { row } from '../common/pins';
import type { PartDef } from '../types';

/** HC-05 and HC-06: a serial cable without a cable, to a phone or a computer. */
export const part: PartDef = {
  id: 'bluetooth',
  group: 'sensor',
  order: 70,
  box: { x: -36, y: -292, width: 132, height: 298 },
  plugs: true,
  pins: row([
    ['vcc', 'power'],
    ['gnd', 'ground'],
    ['txd', 'signal'],
    ['rxd', 'signal', { optional: true }],
  ]),
  panel: 'phone',
  wireColor: '#1F62B5',
};
