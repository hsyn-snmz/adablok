import { num } from '../art-types';
import type { BuildModel } from '../common/kit';
import { MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip } from '../common/module-model';

const PINS = [0, 20, 40, 60, 80];
const HINGE = PCB_TOP + 34;
/** Radians for the full way of the stick. */
const TILT = 0.4;

export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS });
  pcb(kit, {
    x: -60,
    y: -288,
    width: 200,
    height: 264,
    color: 'black',
    holes: [
      [-44, -272],
      [124, -272],
      [-44, -42],
      [124, -42],
    ],
  });
  kit.print(-60, -100, 200, 76, PCB_TOP, (pen) => pinNames(pen, ['GND', '5V', 'VRx', 'VRy', 'SW'], PINS, -34));
  kit.box(-34, -250, 148, 148, PCB_TOP, 40, kit.metal, { r: 8 });
  kit.cyl(40, -176, 60, PCB_TOP + 39, 12, kit.paint('#14171c', 0.5), 48);
  const stick = kit.moving(40, HINGE, -176, () => {
    kit.cyl(0, 0, 13, 0, 60, kit.black);
    kit.cyl(0, 0, 22, 44, 16, kit.black, 44);
    kit.cyl(0, 0, 44, 60, 12, kit.paint('#262b34', 0.6), 42);
    kit.cyl(0, 0, 29, 71, 2.4, kit.paint('#343a45', 0.7));
  });
  return {
    end: MODULE_PIN,
    update: (state) => {
      stick.rotation.z = (-(num(state['x'], 50) - 50) / 50) * TILT;
      stick.rotation.x = ((num(state['y'], 50) - 50) / 50) * TILT;
      stick.position.y = HINGE - (state['pressed'] ? 7 : 0);
    },
  };
};
