import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'digit',
  group: 'display',
  order: 30,
  box: { x: -14, y: -138, width: 108, height: 156 },
  plugs: true,
  pins: [
    ...row(
      [
        ['g', 'passive'],
        ['f', 'passive'],
        ['com1', 'passive', { name: 'common' }],
        ['a', 'passive'],
        ['b', 'passive'],
      ],
      { y: -120 },
    ),
    ...row([
      ['e', 'passive'],
      ['d', 'passive'],
      ['com2', 'passive', { name: 'common' }],
      ['c', 'passive'],
      ['dp', 'passive', { optional: true }],
    ]),
  ],
  joined: [['com1', 'com2']],
  uses: ['write'],
  settings: [{ id: 'common', default: 'cathode', options: [{ value: 'cathode' }, { value: 'anode' }] }],
  wireColor: '#C84B05',
};
