import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'gear-motor',
  group: 'motion',
  order: 32,
  box: { x: -62, y: -342, width: 164, height: 348 },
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
