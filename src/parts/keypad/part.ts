import { row } from '../common/pins';
import type { PartDef } from '../types';
import { BOTTOM, isSmall, shapeOf } from './keys';

const { body } = shapeOf({});

/** Flat keypad with 16 or 12 keys. A key joins the wire of its row with the wire of its column. */
export const part: PartDef = {
  id: 'keypad',
  group: 'basic',
  order: 45,
  box: { x: body.x - 6, y: body.y - 6, width: body.width + 12, height: body.height - BOTTOM + 12 },
  plugs: false,
  pins: row(
    ['r1', 'r2', 'r3', 'r4', 'c1', 'c2', 'c3', 'c4'].map((id) => [id, 'signal']),
    { exit: 'down' },
  ),
  lacks: (props) => (isSmall(props) ? ['c4'] : []),
  settings: [
    {
      id: 'size',
      default: '4x4',
      options: [
        { value: '4x4', text: '4 × 4' },
        { value: '3x4', text: '3 × 4' },
      ],
    },
  ],
  panel: 'keypad',
  wireColor: '#1F62B5',
};
