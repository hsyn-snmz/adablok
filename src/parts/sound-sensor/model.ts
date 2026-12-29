import type { BuildModel } from '../common/kit';
import { chip, MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip, smallLight, trimmer } from '../common/module-model';

const PINS = [0, 20, 40, 60];
const TOP = PCB_TOP + 50;

export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS });
  pcb(kit, {
    x: -30,
    y: -200,
    width: 120,
    height: 176,
    color: 'red',
    holes: [
      [-14, -40],
      [74, -40],
    ],
  });
  kit.print(-30, -90, 120, 66, PCB_TOP, (pen) => pinNames(pen, ['AO', 'GND', 'VCC', 'DO'], PINS, -44));
  trimmer(kit, { x: -20, y: -142 });
  chip(kit, { x: 34, y: -138, width: 44, height: 28 });
  const power = smallLight(kit, { x: -4, y: -86, color: 'red' });
  const light = smallLight(kit, { x: 66, y: -86, color: 'green' });
  kit.cyl(30, -200, 46, PCB_TOP - 8, 58, kit.metal);
  kit.cyl(30, -200, 38, TOP - 0.5, 1.2, kit.paint('#23272f', 0.95));
  const waves = kit.waves(30, -200, TOP + 14, [30, 46], '#a62b78');
  return {
    end: MODULE_PIN,
    update: (state) => {
      power(Boolean(state['on']));
      light(Boolean(state['loud']));
      waves(Boolean(state['loud']));
    },
  };
};
