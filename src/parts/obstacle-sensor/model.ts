import { num } from '../art-types';
import type { BuildModel } from '../common/kit';
import { chip, MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip, smallLight, trimmer } from '../common/module-model';

const PINS = [0, 20, 40];
const EYE_Y = PCB_TOP + 16;

export const model: BuildModel = (kit) => {
  const wall = kit.moving(0, 0, 0, () => {
    kit.box(-24, -254, 88, 20, 2, 66, kit.paint('#c9702a', 0.7));
    for (const y of [24, 46]) kit.box(-24.4, -254.4, 88.8, 20.8, y, 1.6, kit.paint('#f2c08f', 0.8), { r: 0.5 });
  });
  for (const [x, color] of [
    [0, '#eaf2fc'],
    [40, '#23283a'],
  ] as const) {
    for (const side of [-5, 5]) kit.rod([x + side, EYE_Y, -182], [x + side, EYE_Y - 10, -166], 1.8, kit.metal);
    const paint = kit.paint(color, 0.2);
    kit.rod([x, EYE_Y, -180], [x, EYE_Y, -206], 14, paint);
    kit.ball(x, EYE_Y, -206, [14, 14, 14], paint);
  }
  pinStrip(kit, { pins: PINS });
  pcb(kit, { x: -28, y: -174, width: 96, height: 150 });
  kit.print(-28, -174, 96, 150, PCB_TOP, (pen) => pinNames(pen, ['VCC', 'GND', 'OUT'], PINS, -34));
  trimmer(kit, { x: 0, y: -156 });
  chip(kit, { x: -14, y: -104, width: 40, height: 24 });
  const power = smallLight(kit, { x: 52, y: -104, color: 'red' });
  const light = smallLight(kit, { x: 52, y: -84, color: 'green' });
  return {
    end: MODULE_PIN,
    update: (state, props) => {
      const seen = state['obstacle'] === undefined ? num(props['obstacle']) > 0 : Boolean(state['obstacle']);
      wall.visible = seen;
      power(Boolean(state['on']));
      light(seen && Boolean(state['on']));
    },
  };
};
