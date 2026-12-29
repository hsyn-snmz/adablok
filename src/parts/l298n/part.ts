import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'l298n',
  group: 'motion',
  order: 20,
  box: { x: -50, y: -330, width: 340, height: 336 },
  plugs: false,
  pins: [
    ...row(
      [
        ['vs', 'power'],
        ['gnd', 'ground'],
      ],
      { step: 32, exit: 'down' },
    ),
    ...row([['v5', 'passive', { optional: true }]], { x: 64, exit: 'down' }),
    ...row(
      [
        ['ena', 'signal', { optional: true }],
        ['in1', 'signal', { optional: true }],
        ['in2', 'signal', { optional: true }],
        ['in3', 'signal', { optional: true }],
        ['in4', 'signal', { optional: true }],
        ['enb', 'signal', { optional: true }],
      ],
      { x: 120, exit: 'down' },
    ),
    ...row(
      [
        ['out1', 'passive', { optional: true }],
        ['out2', 'passive', { optional: true }],
      ],
      { x: -20, y: -320, step: 32, exit: 'up' },
    ),
    ...row(
      [
        ['out3', 'passive', { optional: true }],
        ['out4', 'passive', { optional: true }],
      ],
      { x: 228, y: -320, step: 32, exit: 'up' },
    ),
  ],
  uses: ['write', 'pwm'],
  wireColor: '#7A3FC4',
};
