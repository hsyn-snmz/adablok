import { ATMEGA328P } from '../common/controller';
import type { PartDef, PinDef, PinKind } from '../types';

const row = (y: number, exit: 'up' | 'down', pins: [string, number, PinKind, string?][]): PinDef[] =>
  pins.map(([id, x, kind, name]) => ({ id, x, y, kind, exit, ...(name ? { name } : {}) }));

export const part: PartDef = {
  id: 'uno',
  group: 'board',
  order: 0,
  box: { x: -50, y: 0, width: 590, height: 420 },
  plugs: false,
  controller: { ...ATMEGA328P, analogPins: 6, flash: 32_256 },
  pins: [
    ...row(20, 'up', [
      ['SCL', 148, 'signal'],
      ['SDA', 168, 'signal'],
      ['AREF', 188, 'passive'],
      ['GND1', 208, 'ground', 'GND'],
      ...[13, 12, 11, 10, 9, 8].map((pin, i): [string, number, PinKind] => [String(pin), 228 + 20 * i, 'signal']),
      ...[7, 6, 5, 4, 3, 2, 1, 0].map((pin, i): [string, number, PinKind] => [String(pin), 360 + 20 * i, 'signal']),
    ]),
    ...row(400, 'down', [
      ['IOREF', 240, 'passive'],
      ['RESET', 260, 'passive'],
      ['3V3', 280, 'power', '3.3V'],
      ['5V', 300, 'power'],
      ['GND2', 320, 'ground', 'GND'],
      ['GND3', 340, 'ground', 'GND'],
      ['VIN', 360, 'passive'],
      ...[0, 1, 2, 3, 4, 5].map((pin): [string, number, PinKind] => [`A${pin}`, 400 + 20 * pin, 'signal']),
    ]),
  ],
  joined: [
    ['GND1', 'GND2', 'GND3'],
    ['5V', 'IOREF'],
    ['SDA', 'A4'],
    ['SCL', 'A5'],
  ],
};
