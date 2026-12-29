import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'water-pump',
  group: 'motion',
  order: 45,
  box: { x: -46, y: -262, width: 196, height: 268 },
  plugs: false,
  pins: row(
    [
      ['minus', 'passive'],
      ['plus', 'passive'],
    ],
    { step: 40, exit: 'down' },
  ),
  wireColor: '#1F62B5',
};
