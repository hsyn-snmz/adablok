import { row } from '../common/pins';
import type { PartDef } from '../types';

/** The motor 28BYJ-48, already plugged into its driver board with the chip ULN2003. */
export const part: PartDef = {
  id: 'stepper',
  group: 'motion',
  order: 15,
  box: { x: -60, y: -352, width: 220, height: 358 },
  plugs: false,
  pins: row(
    [
      ['in1', 'signal'],
      ['in2', 'signal'],
      ['in3', 'signal'],
      ['in4', 'signal'],
      ['gnd', 'ground'],
      ['vcc', 'power'],
    ],
    { exit: 'down' },
  ),
  wireColor: '#7A3FC4',
};
