import { row } from '../common/pins';
import type { PartDef } from '../types';
import { CARDS } from './cards';

export const part: PartDef = {
  id: 'color-sensor',
  group: 'sensor',
  order: 65,
  box: { x: -36, y: -242, width: 132, height: 248 },
  plugs: true,
  pins: row([
    ['vcc', 'power'],
    ['gnd', 'ground'],
    ['scl', 'signal'],
    ['sda', 'signal'],
  ]),
  controls: [
    { id: 'card', kind: 'choice', default: 0, options: CARDS.map(({ swatch }, value) => ({ value, swatch })) },
  ],
  wireColor: '#0B7A6B',
};
