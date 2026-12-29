import { num } from '../art-types';
import { polygon, roundHole, write, type BuildModel } from '../common/kit';
import { boardBox, boardLeft, PCB, pinRow, ROWS } from '../common/board-model';
import { smallLight } from '../common/module-model';

const OUTLINE = [
  [4, 0],
  [514, 0],
  [528, 14],
  [528, 74],
  [540, 88],
  [540, 346],
  [528, 360],
  [528, 416],
  [524, 420],
  [4, 420],
  [0, 416],
  [0, 4],
] as const;
const TOP = ['13', '12', '11', '10', '9', '8'];
const RIGHT = ['7', '6', '5', '4', '3', '2', '1', '0'];
const BOTTOM: [string, number][] = [
  ['3.3V', 279],
  ['5V', 304],
  ['GND', 334],
  ['VIN', 364],
  ...[0, 1, 2, 3, 4, 5].map((pin): [string, number] => [`A${pin}`, 400 + 20 * pin]),
];

export const model: BuildModel = (kit) => {
  const { metal, black, gold } = kit;
  const on = boardBox(kit);
  const board = polygon(OUTLINE);
  for (const [x, z] of [
    [110, 20],
    [122, 398],
    [520, 142],
  ] as const)
    board.holes.push(roundHole(x, z, 12));
  kit.slab(board, PCB - 12, 12, kit.paint('#0b7580', 0.45), 0.8);
  kit.print(0, 0, 540, 420, PCB, (pen) => {
    pen.strokeStyle = '#0a5e68';
    pen.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      pen.stroke(new Path2D(`M${228 + 20 * i} 56V${92 + 5 * i}L${262 + 20 * i} ${130 + 5 * i}V160`));
      pen.stroke(new Path2D(`M160 ${180 + 5 * i}H${205 + 3 * i}L${230 + 3 * i} 270`));
    }
    for (const [x, z] of [
      [190, 246],
      [214, 252],
      [172, 310],
      [148, 226],
      [104, 308],
      [440, 160],
    ] as const) {
      pen.fillStyle = '#d3ab4f';
      pen.beginPath();
      pen.arc(x, z, 4, 0, 7);
      pen.fill();
    }
    TOP.forEach((name, i) => write(pen, name, 228 + 20 * i, 50, 14));
    RIGHT.forEach((name, i) => write(pen, name, 360 + 20 * i, 50, 14));
    for (const [name, x] of BOTTOM) write(pen, name, x, 383, 12.5);
    ['SCL', 'SDA', 'AREF', 'GND'].forEach((name, i) => {
      pen.save();
      pen.translate(143 + 20 * i, 36);
      pen.rotate(Math.PI / 2);
      pen.textAlign = 'left';
      write(pen, name, 0, 0, 12.5);
      pen.restore();
    });
    for (const [name, x, z] of [
      ['L', 186, 107],
      ['TX', 186, 135],
      ['RX', 186, 157],
      ['ON', 458, 147],
    ] as const)
      write(pen, name, x, z, 13);
    write(pen, 'UNO', 331, 226, 56, '#fff', 700);
    pen.strokeStyle = '#fff';
    pen.lineWidth = 3;
    pen.stroke(new Path2D('M258 172H404Q416 172 416 184V228Q416 240 404 240H258Q246 240 246 228V184Q246 172 258 172z'));
  });

  boardLeft(kit);
  // The main chip with its legs.
  for (let i = 0; i < 14; i++) for (const z of [275, 341]) on(242.5 + 20 * i, z, 9, 9, 18, metal, 0.6);
  on(234, 280, 286, 65, 12, kit.paint('#0f1216', 0.7));
  on(232, 282, 288, 61, 24, black, 3, PCB + 12);
  kit.print(232, 282, 288, 61, PCB + 36, (pen) => {
    write(pen, 'ATMEGA328P', 376, 319, 19, '#c4ccd6', 500);
    pen.fillStyle = '#0a0c0f';
    pen.beginPath();
    pen.arc(232, 312, 11, 0, 7);
    pen.fill();
  });
  for (const [x, z, count] of [
    [138, 10, 10],
    [350, 10, 8],
    [210, 390, 8],
    [390, 390, 6],
  ] as const)
    pinRow(kit, x, z, count);
  for (let i = 0; i < 3; i++)
    for (const x of [495, 513]) {
      on(x - 9, 182 + 18 * i, 18, 18, 14, black, 1);
      on(x - 2.5, 188.5 + 18 * i, 5, 5, 48, gold, 0.5);
    }
  const light = (x: number, y: number, color: 'yellow' | 'green') => smallLight(kit, { x, y, color, ground: PCB });
  const [led13, tx, rx, power] = [
    light(212, 102, 'yellow'),
    light(212, 130, 'yellow'),
    light(212, 152, 'yellow'),
    light(486, 142, 'green'),
  ];
  return {
    end: { kind: 'socket', y: ROWS },
    update: (state) => {
      led13(num(state['led13']));
      tx(Boolean(state['tx']));
      rx(Boolean(state['rx']));
      power(state['power'] !== false);
    },
  };
};
