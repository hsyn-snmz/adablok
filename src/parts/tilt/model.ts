import { num } from '../art-types';
import { turn, type BuildModel } from '../common/kit';
import { chip, MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip, smallLight, trimmer } from '../common/module-model';

const PINS = [0, 20, 40];
const Y = PCB_TOP + 12;

export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS });
  pcb(kit, { x: -28, y: -154, width: 96, height: 130 });
  kit.print(-28, -154, 96, 130, PCB_TOP, (pen) => pinNames(pen, ['VCC', 'GND', 'DO'], PINS, -34));
  chip(kit, { x: -18, y: -100, width: 36, height: 22 });
  trimmer(kit, { x: 28, y: -106, size: 32 });
  const light = smallLight(kit, { x: 54, y: -56, color: 'red' });
  const ball = { near: -30, far: -64 };
  const tube = kit.moving(20, Y, -142, () => {
    for (const x of [-8, 8]) kit.rod([x, 0, 0], [x, 0, -18], 2, kit.metal);
    kit.rod([0, 0, -16], [0, 0, -22], 16, kit.paint('#e3b94f', 0.35, 0.6));
    kit.rod([0, 0, -72], [0, 0, -78], 16, kit.paint('#e3b94f', 0.35, 0.6));
    kit.rod([0, 0, -22], [0, 0, -72], 15, kit.clear('#fff0c0', 0.4));
  });
  const balls = [ball.near, ball.far].map((z) =>
    kit.moving(20, Y, -142, () => {
      kit.ball(0, 0, z, [8, 8, 8], kit.metal);
    }),
  );
  return {
    end: MODULE_PIN,
    update: (state, props) => {
      const tilted = state['tilted'] === undefined ? num(props['tilted']) > 0 : Boolean(state['tilted']);
      turn(tube, tilted ? 48 : 0);
      balls.forEach((group, index) => {
        turn(group, tilted ? 48 : 0);
        group.visible = (index === 1) === tilted;
      });
      light(Boolean(state['on']));
    },
  };
};
