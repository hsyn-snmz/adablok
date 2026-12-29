import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'ir-receiver',
  group: 'sensor',
  order: 60,
  box: { x: -12, y: -92, width: 64, height: 98 },
  plugs: true,
  pins: row([
    ['out', 'signal'],
    ['gnd', 'ground'],
    ['vcc', 'power'],
  ]),
  controls: [{ id: 'key', kind: 'press', default: 0 }],
  panel: 'remote',
  wireColor: '#7A3FC4',
};
