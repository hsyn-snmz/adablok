import { row } from '../common/pins';
import type { PartDef } from '../types';

export const part: PartDef = {
  id: 'dht11',
  group: 'sensor',
  order: 20,
  box: { x: -32, y: -196, width: 104, height: 202 },
  plugs: true,
  pins: row([
    ['vcc', 'power'],
    ['data', 'signal'],
    ['gnd', 'ground'],
  ]),
  controls: [
    { id: 'temperature', kind: 'slider', min: 0, max: 50, default: 24, unit: '°C' },
    { id: 'humidity', kind: 'slider', min: 20, max: 90, default: 45, unit: '%' },
  ],
  wireColor: '#2C62D6',
};
