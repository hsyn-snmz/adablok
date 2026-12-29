import { ATMEGA328P } from '../common/controller';
import type { PartDef, PinDef, PinKind } from '../types';

type Pin = [id: string, kind: PinKind, name?: string];
const row = (y: number, exit: 'up' | 'down', pins: Pin[]): PinDef[] =>
  pins.map(([id, kind, name], index) => ({ id, x: 20 * index, y, kind, exit, ...(name ? { name } : {}) }));

/** The legs of both rows go into a breadboard with the gap in the middle below the board. */
export const part: PartDef = {
  id: 'nano',
  group: 'board',
  order: 1,
  box: { x: -47, y: -131, width: 364, height: 142 },
  plugs: true,
  controller: { ...ATMEGA328P, analogPins: 8, onlyMeasures: ['A6', 'A7'], flash: 30_720 },
  pins: [
    ...row(0, 'down', [
      ['13', 'signal'],
      ['3V3', 'power', '3.3V'],
      ['AREF', 'passive'],
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((pin): Pin => [`A${pin}`, 'signal']),
      ['5V', 'power'],
      ['RESET', 'passive'],
      ['GND1', 'ground', 'GND'],
      ['VIN', 'passive'],
    ]),
    ...row(-120, 'up', [
      ...[12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2].map((pin): Pin => [String(pin), 'signal']),
      ['GND2', 'ground', 'GND'],
      ['RESET2', 'passive', 'RESET'],
      ['0', 'signal'],
      ['1', 'signal'],
    ]),
  ],
  joined: [
    ['GND1', 'GND2'],
    ['RESET', 'RESET2'],
  ],
};
