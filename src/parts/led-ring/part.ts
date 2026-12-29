import { row } from '../common/pins';
import type { PartDef } from '../types';

/** Eight WS2812B lights in a circle; one wire tells all of them their colours. */
export const part: PartDef = {
  id: 'led-ring',
  group: 'display',
  order: 15,
  box: { x: -80, y: -214, width: 200, height: 220 },
  plugs: false,
  pins: row(
    [
      ['gnd', 'ground'],
      ['vcc', 'power'],
      ['di', 'signal'],
    ],
    { exit: 'down' },
  ),
  wireColor: '#7A3FC4',
};
