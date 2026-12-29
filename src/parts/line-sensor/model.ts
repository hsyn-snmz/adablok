import { num } from '../art-types';
import type { BuildModel } from '../common/kit';
import { chip, MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip, smallLight } from '../common/module-model';

const PINS = [0, 20, 40];

export const model: BuildModel = (kit) => {
  // The paper with or without the black line.
  kit.box(-34, -194, 108, 42, 1, 3, kit.paint('#fbfcfe', 0.7), { r: 3, bevel: 0.4 });
  const line = kit.moving(0, 0, 0, () => {
    kit.box(0, -194, 40, 42, 3.8, 0.8, kit.paint('#14171c', 0.7), { r: 0.5 });
  });
  pinStrip(kit, { pins: PINS });
  pcb(kit, { x: -28, y: -158, width: 96, height: 134 });
  kit.print(-28, -158, 96, 134, PCB_TOP, (pen) => pinNames(pen, ['VCC', 'GND', 'OUT'], PINS, -34));
  chip(kit, { x: -8, y: -100, width: 36, height: 22 });
  const light = smallLight(kit, { x: 52, y: -88, color: 'green' });
  kit.box(-14, -154, 68, 38, PCB_TOP, 24, kit.paint('#0f1216', 0.45), { r: 3 });
  kit.ball(4, PCB_TOP + 23, -135, [12, 7, 12], kit.paint('#b9d6f5', 0.2));
  kit.ball(36, PCB_TOP + 23, -135, [12, 7, 12], kit.paint('#2b2f45', 0.2));
  return {
    end: MODULE_PIN,
    update: (state, props) => {
      line.visible = state['line'] === undefined ? num(props['line']) > 0 : Boolean(state['line']);
      light(Boolean(state['on']));
    },
  };
};
