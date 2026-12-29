import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'rgb',
  group: 'display',
  order: 10,
  box: { x: -8, y: -128, width: 76, height: 134 },
  plugs: true,
  pins: row([
    ['red', 'passive'],
    ['common', 'passive'],
    ['green', 'passive'],
    ['blue', 'passive'],
  ]),
  uses: ['pwm', 'write'],
  settings: [{ id: 'common', default: 'cathode', options: [{ value: 'cathode' }, { value: 'anode' }] }],
  wireColor: '#7A3FC4',
};
