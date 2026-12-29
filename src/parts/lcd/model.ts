import type { BuildModel } from '../common/kit';
import { MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip } from '../common/module-model';
import { columnsOf } from './letters';

const PINS = [0, 20, 40, 60];
const LEFT = 52;
const TOP = -200;
const LETTER = 28.6;
const LINE = 47;
const DOT = 4.7;
const FACE = PCB_TOP + 56;

export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS });
  pcb(kit, {
    x: -36,
    y: -286,
    width: 624,
    height: 262,
    color: 'green',
    holes: [
      [-18, -268],
      [570, -268],
      [-18, -44],
      [570, -44],
    ],
  });
  kit.print(-36, -80, 120, 56, PCB_TOP, (pen) => pinNames(pen, ['GND', 'VCC', 'SDA', 'SCL'], PINS, -34));
  // The metal frame leaves the glass free.
  kit.box(6, -250, 540, 186, PCB_TOP, FACE - PCB_TOP - 2, kit.black, { r: 5 });
  const frame = kit.paint('#343a45', 0.4, 0.3);
  kit.box(6, -250, 540, 24, FACE - 8, 12, frame);
  kit.box(6, -88, 540, 24, FACE - 8, 12, frame);
  kit.box(6, -250, 22, 186, FACE - 8, 12, frame);
  kit.box(524, -250, 22, 186, FACE - 8, 12, frame);
  const redraw = kit.screen(28, -226, 496, 138, FACE - 1);

  let shown = '';
  let blinking = false;
  let last: Parameters<NonNullable<ReturnType<BuildModel>['update']>>[0] = {};
  const draw = (cursorOn: boolean) =>
    redraw((pen) => {
      const light = last['light'] === undefined || Boolean(last['light']);
      const rows = (last['rows'] as number[][] | undefined) ?? [];
      const shapes = (last['shapes'] as number[] | undefined) ?? [];
      const cursor = last['cursor'] as { row: number; column: number; blink: boolean } | null | undefined;
      pen.fillStyle = light ? '#2a50e8' : '#1b2a5e';
      pen.fillRect(28, -226, 496, 138);
      pen.fillStyle = light ? 'rgb(0 0 0 / 13%)' : 'rgb(0 0 0 / 20%)';
      for (const line of [0, 1])
        for (let column = 0; column < 16; column++)
          pen.fillRect(LEFT + column * LETTER - 1, TOP + line * LINE - 1, 25, 39);
      pen.fillStyle = light ? '#f4f8ff' : '#5e74b8';
      rows.forEach((row, line) =>
        row.forEach((code, column) =>
          columnsOf(code, shapes).forEach((bits, x) => {
            for (let y = 0; y < 8; y++)
              if ((bits >> y) & 1) pen.fillRect(LEFT + column * LETTER + x * DOT, TOP + line * LINE + y * DOT, 4, 4);
          }),
        ),
      );
      if (cursor && cursor.column >= 0 && cursor.column < 16 && (cursorOn || !cursor.blink)) {
        const [x, y] = [LEFT + cursor.column * LETTER, TOP + cursor.row * LINE];
        if (cursor.blink) pen.fillRect(x, y, 23, 37);
        else pen.fillRect(x, y + 7 * DOT, 23, 4);
      }
    });
  return {
    end: MODULE_PIN,
    update: (state) => {
      const text = JSON.stringify(state);
      if (text === shown) return;
      shown = text;
      last = state;
      blinking = Boolean((state['cursor'] as { blink?: boolean } | null | undefined)?.blink);
      draw(true);
    },
    blink: (on) => {
      if (blinking) draw(on);
    },
  };
};
