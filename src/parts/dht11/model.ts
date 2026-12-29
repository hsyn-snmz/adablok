import type { BuildModel } from '../common/kit';
import { MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip, smallLight } from '../common/module-model';

const PINS = [0, 20, 40];
const TOP = PCB_TOP + 42;

export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS });
  pcb(kit, { x: -30, y: -192, width: 100, height: 168, color: 'black' });
  kit.print(-30, -80, 100, 56, PCB_TOP, (pen) => pinNames(pen, ['VCC', 'DATA', 'GND'], PINS, -34));
  const light = smallLight(kit, { x: 58, y: -52, color: 'red' });
  kit.box(-22, -184, 84, 110, PCB_TOP, TOP - PCB_TOP, kit.paint('#33a1ee', 0.45), { r: 4, bevel: 2 });
  const slot = kit.paint('#0b4a7f', 0.7);
  for (const z of [-166, -152, -138, -124, -110, -96])
    for (const x of [-9, 9, 27]) kit.box(x, z, 14, 8, TOP - 0.6, 1, slot, { r: 0.5 });
  return { end: MODULE_PIN, update: (state) => light(Boolean(state['on'])) };
};
