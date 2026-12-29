import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'tm1637',
  group: 'display',
  order: 40,
  box: { x: -124, y: -204, width: 308, height: 208 },
  plugs: false,
  pins: row(
    [
      ['clk', 'signal'],
      ['dio', 'signal'],
      ['vcc', 'power'],
      ['gnd', 'ground'],
    ],
    { exit: 'down' },
  ),
  wireColor: '#C84B05',
};
