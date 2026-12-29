import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'joystick',
  group: 'analog',
  order: 20,
  box: { x: -64, y: -292, width: 208, height: 296 },
  plugs: false,
  pins: row(
    [
      ['gnd', 'ground'],
      ['vcc', 'power'],
      ['vrx', 'signal', { optional: true }],
      ['vry', 'signal', { optional: true }],
      ['sw', 'signal', { optional: true }],
    ],
    { exit: 'down' },
  ),
  uses: ['analog', 'read'],
  contacts: [['sw', 'gnd']],
  // The stick jumps back to the middle, so its place is not saved as a setting of the user.
  controls: [
    { id: 'x', kind: 'slider', min: 0, max: 100, default: 50 },
    { id: 'y', kind: 'slider', min: 0, max: 100, default: 50 },
    { id: 'pressed', kind: 'press', default: 0 },
  ],
  panel: 'stick',
  wireColor: '#7A3FC4',
};
