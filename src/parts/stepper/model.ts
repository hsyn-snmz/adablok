import { num } from '../art-types';
import { polygon, turn, write, type BuildModel } from '../common/kit';
import { chip, MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip, smallLight } from '../common/module-model';

const PINS = [0, 20, 40, 60, 80, 100];
const WIRES = ['#2f78d8', '#e58ab5', '#f5c518', '#f0912b', '#d9362b'];
const TOP = 78;

export const model: BuildModel = (kit) => {
  // The motor.
  kit.box(-34, -262, 168, 26, TOP - 8, 6, kit.paint('#aeb6bf', 0.35, 0.8), { r: 12 });
  for (const x of [-22, 122]) kit.cyl(x, -249, 6, TOP - 2, 1, kit.black);
  kit.cyl(50, -249, 62, 0, TOP, kit.metal);
  kit.box(26, -196, 48, 20, 8, 56, kit.paint('#2f78d8', 0.4));
  kit.cyl(50, -272, 15, TOP, 6, kit.gold);
  kit.cyl(50, -272, 8, TOP + 6, 22, kit.gold);
  // An arm on the shaft, so that turning can be seen.
  const arm = kit.moving(50, TOP + 22, -272, () => {
    const red = kit.paint('#d9362b', 0.4);
    kit.slab(
      polygon([
        [-13, 4],
        [-7, -58],
        [0, -66],
        [7, -58],
        [13, 4],
        [0, 14],
      ]),
      0,
      9,
      red,
    );
    kit.cyl(0, 0, 9, 9, 3, kit.gold);
  });
  WIRES.forEach((color, index) =>
    kit.tube(
      [
        [34 + index * 8, 24, -178],
        [34 + index * 8, 34, -168],
        [34 + index * 8, PCB_TOP + 14, -154],
        [34 + index * 8, PCB_TOP + 12, -146],
      ],
      2.8,
      kit.paint(color),
      16,
    ),
  );
  // The driver board.
  pinStrip(kit, { pins: PINS });
  pcb(kit, { x: -30, y: -160, width: 160, height: 136, color: 'green' });
  kit.box(24, -158, 52, 20, PCB_TOP, 22, kit.paint('#f3f5f9'));
  chip(kit, { x: 6, y: -122, width: 72, height: 24, legs: 8 });
  kit.print(6, -122, 72, 24, PCB_TOP + 13, (pen) => write(pen, 'ULN2003', 42, -106, 11, '#c9d0d6'));
  kit.print(-30, -72, 160, 48, PCB_TOP, (pen) => pinNames(pen, ['IN1', 'IN2', 'IN3', 'IN4', 'GND', '5V'], PINS, -34));
  const coils = [0, 1, 2, 3].map((index) => smallLight(kit, { x: PINS[index]!, y: -80, color: 'red' }));
  return {
    end: MODULE_PIN,
    update: (state) => {
      turn(arm, num(state['angle']));
      const lit = Array.isArray(state['coils']) ? (state['coils'] as number[]) : [];
      coils.forEach((show, index) => show(Boolean(lit[index])));
    },
  };
};
