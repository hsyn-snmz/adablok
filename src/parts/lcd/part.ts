import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'lcd',
  group: 'display',
  order: 20,
  box: { x: -40, y: -290, width: 632, height: 294 },
  plugs: false,
  pins: row(
    [
      ['gnd', 'ground'],
      ['vcc', 'power'],
      ['sda', 'signal'],
      ['scl', 'signal'],
    ],
    { exit: 'down' },
  ),
  wireColor: '#2C62D6',
};
