import { write, type BuildModel } from '../common/kit';
import { chip, MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip, smallLight } from '../common/module-model';

const PINS = [0, 20, 40, 60];

export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS });
  pcb(kit, { x: -30, y: -286, width: 120, height: 262 });
  kit.print(-30, -90, 120, 66, PCB_TOP, (pen) => {
    pinNames(pen, ['VCC', 'GND', 'TXD', 'RXD'], PINS, -34);
    write(pen, 'HC-05/06', 22, -76, 13);
  });
  kit.box(-20, -278, 100, 184, PCB_TOP, 6, kit.paint('#1a7c4d', 0.45), { r: 2, bevel: 0.6 });
  for (let y = -222; y < -95; y += 15) for (const x of [-20.5, 71.5]) kit.box(x, y, 9, 8, PCB_TOP, 6.6, kit.gold);
  // The antenna is a folded copper line.
  const antenna: [number, number, number, number][] = [
    [-10, -270, 5, 38],
    [4, -270, 5, 28],
    [18, -270, 5, 28],
    [32, -270, 5, 28],
    [46, -270, 5, 28],
    [-10, -270, 19, 5],
    [4, -247, 19, 5],
    [18, -270, 19, 5],
    [32, -247, 19, 5],
    [46, -270, 22, 5],
  ];
  for (const [x, y, width, height] of antenna) kit.box(x, y, width, height, PCB_TOP + 6, 0.6, kit.gold, { r: 0.3 });
  chip(kit, { x: 8, y: -218, width: 44, height: 44, legs: 5 });
  chip(kit, { x: 4, y: -154, width: 52, height: 34, legs: 6 });
  const light = smallLight(kit, { x: 76, y: -62, color: 'red' });
  return { end: MODULE_PIN, update: (state) => light(Boolean(state['on'])) };
};
