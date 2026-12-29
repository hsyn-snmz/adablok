import { num } from '../art-types';
import { boardBox, boardLeft, PCB, pinRow, ROWS } from '../common/board-model';
import { polygon, roundHole, write, type BuildModel } from '../common/kit';
import { smallLight } from '../common/module-model';

const OUTLINE = [
  [4, 0],
  [774, 0],
  [788, 14],
  [788, 24],
  [800, 36],
  [800, 346],
  [788, 360],
  [788, 416],
  [784, 420],
  [4, 420],
  [0, 416],
  [0, 4],
] as const;

export const model: BuildModel = (kit) => {
  const { metal, black, gold } = kit;
  const on = boardBox(kit);
  const board = polygon(OUTLINE);
  for (const [x, z] of [
    [110, 20],
    [122, 398],
    [520, 142],
    [520, 350],
    [710, 20],
    [760, 398],
  ] as const)
    board.holes.push(roundHole(x, z, 12));
  kit.slab(board, PCB - 12, 12, kit.paint('#0b7580', 0.45), 0.8);
  kit.print(0, 0, 800, 420, PCB, (pen) => {
    pen.strokeStyle = '#0a5e68';
    pen.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      pen.stroke(new Path2D(`M${268 + 20 * i} 56V${92 + 4 * i}L${344 + 10 * i} ${130 + 4 * i}V170`));
      pen.stroke(new Path2D(`M${540 + 20 * i} 56V${84 + 5 * i}L${526 + 14 * i} ${100 + 5 * i}H470L448 ${182 + 6 * i}`));
      pen.stroke(new Path2D(`M${400 + 20 * i} 366V${352 - 5 * i}L${352 + 9 * i} ${330 - 3 * i}V292`));
    }
    const digital = (first: number, count: number, step: number, x: number) => {
      for (let i = 0; i < count; i++) write(pen, String(first + step * i), x + 20 * i, 50, 14);
    };
    digital(13, 6, -1, 228);
    digital(7, 8, -1, 360);
    digital(14, 8, 1, 540);
    for (const [name, x] of [
      ['3.3V', 279],
      ['5V', 304],
      ['GND', 334],
      ['VIN', 364],
    ] as const)
      write(pen, name, x, 383, 12.5);
    for (let pin = 0; pin < 16; pin++)
      write(pen, `A${pin}`, (pin < 8 ? 400 : 420) + 20 * pin, 383, pin < 10 ? 12.5 : 10);
    for (let i = 0; i < 16; i++) {
      write(pen, String(22 + 2 * i), 718, 45 + 20 * i, 13);
      write(pen, String(23 + 2 * i), 781, 45 + 20 * i, 12);
    }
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
    write(pen, 'MEGA', 612, 222, 52, '#fff', 700);
    write(pen, '2560', 612, 252, 24);
    pen.strokeStyle = '#fff';
    pen.lineWidth = 3;
    pen.stroke(new Path2D('M538 164H686Q698 164 698 176V254Q698 266 686 266H538Q526 266 526 254V176Q526 164 538 164z'));
  });
  boardLeft(kit);
  // The main chip is flat, with legs on all four sides.
  for (let i = 0; i < 14; i++) {
    const at = 343 + 7.4 * i;
    for (const z of [167, 288]) on(at, z, 3.6, 9, 4, metal, 0.4);
    for (const x of [331, 452]) on(x, at - 164.8, 9, 3.6, 4, metal, 0.4);
  }
  on(338, 174, 116, 116, 12, black, 3, PCB + 1);
  kit.print(338, 174, 116, 116, PCB + 13, (pen) => {
    write(pen, 'ATMEGA', 396, 228, 15, '#c4ccd6', 500);
    write(pen, '2560', 396, 247, 15, '#c4ccd6', 500);
  });
  for (const [x, z, count, rows] of [
    [138, 10, 10, 1],
    [350, 10, 8, 1],
    [530, 10, 8, 1],
    [210, 390, 8, 1],
    [390, 390, 8, 1],
    [570, 390, 8, 1],
    [730, 10, 2, 18],
  ] as const)
    pinRow(kit, x, z, count, rows);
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
