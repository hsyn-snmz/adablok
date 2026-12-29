import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'servo',
  group: 'motion',
  order: 10,
  box: { x: -70, y: -262, width: 240, height: 268 },
  plugs: false,
  pins: row(
    [
      ['gnd', 'ground'],
      ['vcc', 'power'],
      ['signal', 'signal'],
    ],
    { exit: 'down' },
  ),
  wireColor: '#C84B05',
};
