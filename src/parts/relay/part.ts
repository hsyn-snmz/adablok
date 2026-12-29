import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'relay',
  group: 'motion',
  order: 40,
  box: { x: -46, y: -306, width: 132, height: 312 },
  plugs: false,
  pins: [
    ...row(
      [
        ['gnd', 'ground'],
        ['vcc', 'power'],
        ['in', 'signal'],
      ],
      { exit: 'down' },
    ),
    ...row(
      [
        ['nc', 'passive', { optional: true }],
        ['com', 'passive'],
        ['no', 'passive', { optional: true }],
      ],
      { x: -20, y: -296, step: 40, exit: 'up' },
    ),
  ],
  contacts: [
    ['com', 'no'],
    ['com', 'nc'],
  ],
  uses: ['write'],
  settings: [{ id: 'active', default: 'HIGH', options: [{ value: 'HIGH' }, { value: 'LOW' }] }],
  wireColor: '#2C62D6',
};
