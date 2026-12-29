import { BREADBOARD_SIZE, columnX, HOLES, ROWS } from '@shared/circuit/breadboard';
import { write, type BuildModel } from '../common/kit';
import { BREADBOARD_TOP } from '../common/heights';

export const model: BuildModel = (kit) => {
  const { width, height } = BREADBOARD_SIZE;
  const white = kit.paint('#f6f7f9');
  kit.box(0, 0, width, 200, 0, BREADBOARD_TOP, white, { r: 8, bevel: 3 });
  kit.box(0, 214, width, 200, 0, BREADBOARD_TOP, white, { r: 8, bevel: 3 });
  kit.box(4, 190, width - 8, 34, 0, BREADBOARD_TOP - 24, kit.paint('#dfe3ea', 0.6));
  kit.print(0, 0, width, height, BREADBOARD_TOP, (pen) => {
    for (const { x, y } of HOLES) {
      pen.fillStyle = '#c3c9d3';
      pen.fillRect(x - 5, y - 5, 10, 10);
      pen.fillStyle = '#23272f';
      pen.fillRect(x - 3.8, y - 3.8, 7.6, 7.6);
    }
    for (const [y, color] of [
      [13, '#d9362b'],
      [59, '#1f62b5'],
      [355, '#d9362b'],
      [401, '#1f62b5'],
    ] as const) {
      pen.fillStyle = color;
      pen.fillRect(30, y - 1.2, width - 60, 2.4);
      for (const x of [16, width - 16])
        write(pen, color === '#d9362b' ? '+' : '−', x, y + (y % 354 < 20 ? 19 : -7), 17, color);
    }
    for (const column of [1, 5, 10, 15, 20, 25, 30])
      for (const y of [82, 332]) write(pen, String(column), columnX(column), y, 12, '#5b6472', 500);
    for (const [row, y] of Object.entries(ROWS))
      for (const x of [15, width - 15]) write(pen, row, x, y + 4, 12, '#5b6472', 500);
  });
  return { end: { kind: 'hole', y: BREADBOARD_TOP } };
};
