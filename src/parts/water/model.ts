import { num } from '../art-types';
import type { BuildModel } from '../common/kit';
import { MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip, smallLight } from '../common/module-model';

const PINS = [0, 20, 40];
const DEEP = 270;

export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS, up: true });
  pcb(kit, {
    x: -52,
    y: 24,
    width: 144,
    height: 376,
    color: 'red',
    holes: [
      [-36, 42],
      [76, 42],
    ],
  });
  kit.print(-52, 24, 144, 376, PCB_TOP, (pen) => {
    pinNames(pen, ['S', '+', '−'], PINS, 54);
    pen.strokeStyle = '#f2d98b';
    pen.lineWidth = 6;
    pen.lineCap = 'round';
    for (let index = 0; index < 10; index++)
      pen.stroke(new Path2D(`M${-36 + index * 12.5} ${index % 2 ? 118 : 104}V${index % 2 ? 386 : 372}`));
  });
  const light = smallLight(kit, { x: 20, y: 76, color: 'red' });
  // The water covers the lines from below; it grows with the level.
  const water = kit.moving(0, 0, 412, () => {
    kit.box(-60, -1, 160, 1, 0, PCB_TOP + 12, kit.clear('#3aa0f0', 0.5), { r: 0.5 });
  });
  return {
    end: MODULE_PIN,
    update: (state, props) => {
      const level = num(state['level'], num(props['level'], 0)) / 100;
      water.visible = level > 0;
      water.scale.z = DEEP * level + 12;
      light(Boolean(state['on']));
    },
  };
};
