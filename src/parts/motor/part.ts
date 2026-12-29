import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'motor',
  group: 'motion',
  order: 30,
  box: { x: -60, y: -250, width: 160, height: 256 },
  plugs: false,
  pins: row(
    [
      ['a', 'passive', { name: 'end' }],
      ['b', 'passive', { name: 'end' }],
    ],
    { step: 40, exit: 'down' },
  ),
  wireColor: '#C84B05',
};
