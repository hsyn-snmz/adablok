import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'switch',
  group: 'basic',
  order: 40,
  box: { x: -32, y: -68, width: 104, height: 76 },
  plugs: true,
  pins: row([
    ['left', 'passive', { optional: true }],
    ['common', 'passive'],
    ['right', 'passive', { optional: true }],
  ]),
  uses: ['read'],
  contacts: [
    ['common', 'left'],
    ['common', 'right'],
  ],
  controls: [{ id: 'on', kind: 'toggle', default: 0 }],
  wireColor: '#0B7A6B',
};
