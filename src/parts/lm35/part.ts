import { row } from '../common/pins';
import type { PartDef } from '../types';

/** Seen from the flat side: supply, output, GND. */
export const part: PartDef = {
  id: 'lm35',
  group: 'analog',
  order: 45,
  box: { x: -12, y: -92, width: 64, height: 96 },
  plugs: true,
  pins: row([
    ['vcc', 'power'],
    ['out', 'signal'],
    ['gnd', 'ground'],
  ]),
  uses: ['analog'],
  controls: [{ id: 'temperature', kind: 'slider', min: 0, max: 100, default: 25, unit: '°C' }],
  wireColor: '#D3302F',
};
