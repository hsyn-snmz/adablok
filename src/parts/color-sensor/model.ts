import { num } from '../art-types';
import type { BuildModel } from '../common/kit';
import { chip, MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip } from '../common/module-model';
import { CARDS } from './cards';

const PINS = [0, 20, 40, 60];

export const model: BuildModel = (kit) => {
  const paper = kit.ownPaint('#ffffff', 0.7);
  const card = kit.moving(0, 0, 0, () => {
    kit.box(-32, -240, 124, 66, 1, 4, paper, { r: 6, bevel: 0.6 });
  });
  pinStrip(kit, { pins: PINS });
  pcb(kit, {
    x: -30,
    y: -186,
    width: 120,
    height: 162,
    color: 'black',
    holes: [
      [-14, -170],
      [74, -170],
    ],
  });
  kit.print(-30, -90, 120, 66, PCB_TOP, (pen) => pinNames(pen, ['VIN', 'GND', 'SCL', 'SDA'], PINS, -34));
  chip(kit, { x: 12, y: -148, width: 36, height: 30 });
  kit.box(20, -142, 20, 18, PCB_TOP + 12, 2, kit.paint('#cfe0f5', 0.2), { r: 1.5 });
  for (const [x, z, color] of [
    [22, -140, '#e8332a'],
    [31, -140, '#22a654'],
    [22, -132, '#2b66e0'],
    [31, -132, '#ffffff'],
  ] as const)
    kit.box(x, z, 7, 6, PCB_TOP + 14, 0.6, kit.paint(color), { r: 0.5 });
  const lamps = [-10, 70].map((x) => {
    const paint = kit.ownPaint('#f6e9a8', 0.4);
    paint.emissive.set('#fff0b0');
    kit.box(x - 9, -142, 18, 18, PCB_TOP, 8, paint);
    return { paint, glow: kit.glow(x, PCB_TOP + 14, -133, 90) };
  });
  return {
    end: MODULE_PIN,
    update: (state, props) => {
      const chosen = num(state['card'], num(props['card']));
      card.visible = chosen > 0;
      paper.color.set(CARDS[chosen]?.swatch ?? '#ffffff');
      const on = Boolean(state['on']);
      for (const { paint, glow } of lamps) {
        paint.emissiveIntensity = on ? 1.2 : 0;
        glow(on ? '#ffe89a' : null, 0.8);
      }
    },
  };
};
