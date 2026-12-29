import { row } from '../common/pins';
import type { PartDef } from '../types';

/** A mains adapter with a fixed voltage. */
export const part: PartDef = {
  id: 'supply-5v',
  group: 'motion',
  order: 55,
  box: { x: -54, y: -236, width: 148, height: 242 },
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
