import type { PartDef, PinDef, PinKind } from '../types';

type Pin = [id: string, kind: PinKind, name?: string];
const row = (x: number, y: number, exit: 'up' | 'down', pins: Pin[]): PinDef[] =>
  pins.map(([id, kind, name], i) => ({ id, x: x + 20 * i, y, kind, exit, ...(name ? { name } : {}) }));
const signals = (first: number, count: number, step: 1 | -1 = 1): Pin[] =>
  Array.from({ length: count }, (_, i) => [String(first + i * step), 'signal']);
const analog = (first: number): Pin[] => Array.from({ length: 8 }, (_, i) => [`A${first + i}`, 'signal']);

/** The two columns at the right end: 5V on top, then 22 and 23 to 52 and 53, and GND below. */
const COLUMNS = Array.from({ length: 18 }, (_, i): [left: Pin, right: Pin] => {
  if (i === 0)
    return [
      ['5V2', 'power', '5V'],
      ['5V3', 'power', '5V'],
    ];
  if (i === 17)
    return [
      ['GND4', 'ground', 'GND'],
      ['GND5', 'ground', 'GND'],
    ];
  return [
    [String(20 + 2 * i), 'signal'],
    [String(21 + 2 * i), 'signal'],
  ];
});

const INTERRUPTS = ['2', '3', '18', '19', '20', '21'];

/** The pins of the Uno are at the same places, so a circuit stays as it is when the board is changed. */
export const part: PartDef = {
  id: 'mega',
  group: 'board',
  order: 2,
  box: { x: -50, y: 0, width: 850, height: 420 },
  plugs: false,
  controller: {
    chip: 'atmega2560',
    analogPins: 16,
    flash: 253_952,
    pwm: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 44, 45, 46].map(String),
    interrupts: INTERRUPTS,
    listens: [
      ...[10, 11, 12, 13, 50, 51, 52, 53].map(String),
      ...[8, 9, 10, 11, 12, 13, 14, 15].map((pin) => `A${pin}`),
    ],
    serials: [
      { name: 'Serial1', rx: '19', tx: '18' },
      { name: 'Serial2', rx: '17', tx: '16' },
      { name: 'Serial3', rx: '15', tx: '14' },
    ],
    remote: INTERRUPTS,
    i2c: { sda: '20', scl: '21' },
    toneTimer: ['9', '10'],
    servoTimer: ['44', '45', '46'],
  },
  pins: [
    ...row(148, 20, 'up', [
      ['SCL', 'signal'],
      ['SDA', 'signal'],
      ['AREF', 'passive'],
      ['GND1', 'ground', 'GND'],
    ]),
    ...row(228, 20, 'up', signals(13, 6, -1)),
    ...row(360, 20, 'up', signals(7, 8, -1)),
    ...row(540, 20, 'up', signals(14, 8)),
    ...row(240, 400, 'down', [
      ['IOREF', 'passive'],
      ['RESET', 'passive'],
      ['3V3', 'power', '3.3V'],
      ['5V', 'power'],
      ['GND2', 'ground', 'GND'],
      ['GND3', 'ground', 'GND'],
      ['VIN', 'passive'],
    ]),
    ...row(400, 400, 'down', analog(0)),
    ...row(580, 400, 'down', analog(8)),
    ...COLUMNS.flatMap((pair, i) =>
      pair.map(([id, kind, name], column): PinDef => ({
        id,
        x: 740 + 20 * column,
        y: 20 + 20 * i,
        kind,
        exit: column === 0 ? 'left' : 'right',
        ...(name ? { name } : {}),
      })),
    ),
  ],
  joined: [
    ['GND1', 'GND2', 'GND3', 'GND4', 'GND5'],
    ['5V', 'IOREF', '5V2', '5V3'],
    ['SDA', '20'],
    ['SCL', '21'],
  ],
};
