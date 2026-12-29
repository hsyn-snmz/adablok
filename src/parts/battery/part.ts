import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'battery',
  group: 'motion',
  order: 50,
  box: { x: -54, y: -330, width: 148, height: 336 },
  plugs: false,
  pins: row(
    [
      ['minus', 'passive'],
      ['plus', 'passive'],
    ],
    { step: 40, exit: 'down' },
  ),
  wireColor: '#D9362B',
};
