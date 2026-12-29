import { num } from '../art-types';
import { turn, type BuildModel } from '../common/kit';

const Y = 34;
const BODY = 84;

/** The yellow motor of simple robot cars, lying on its side with the wheel on top. */
export const model: BuildModel = (kit) => {
  const yellow = kit.paint('#f7b90f', 0.4);
  for (const x of [0, 40]) kit.box(x - 4, -30, 8, 32, Y - 1.5, 3, kit.metal, { r: 0.5 });
  kit.rod([20, Y + 8, -112], [20, Y + 8, -26], 34, kit.metal);
  kit.rod([20, Y + 8, -26], [20, Y + 8, -20], 26, kit.paint('#eaf0f4'));
  kit.box(-22, -134, 84, 42, 4, BODY - 6, kit.paint('#e3a500', 0.4), { r: 4 });
  kit.box(-28, -322, 96, 198, 0, BODY, yellow, { r: 12, bevel: 4 });
  kit.box(11, -340, 18, 24, 30, 24, yellow, { r: 4 });
  for (const x of [-14, 54]) kit.cyl(x, -138, 6, BODY - 2, 5, kit.metal);
  kit.cyl(20, -220, 9, BODY, 20, kit.paint('#f1f3f6'));
  const wheel = kit.moving(20, BODY + 14, -220, () => {
    const rubber = kit.paint('#23272e', 0.8);
    const rim = kit.paint('#ffd35c', 0.4);
    kit.turnedUp(
      [
        [57, 0],
        [74, 0],
        [78, 5],
        [78, 43],
        [74, 48],
        [57, 48],
        [57, 0],
      ],
      rubber,
    );
    for (let step = 0; step < 24; step++) {
      const angle = (step * Math.PI) / 12;
      kit.rod(
        [78 * Math.cos(angle), 4, 78 * Math.sin(angle)],
        [78 * Math.cos(angle), 44, 78 * Math.sin(angle)],
        2.2,
        rubber,
      );
    }
    kit.turnedUp(
      [
        [50, 6],
        [58, 6],
        [58, 42],
        [50, 42],
        [50, 6],
      ],
      rim,
    );
    for (let step = 0; step < 6; step++) {
      const angle = (step * Math.PI) / 3;
      const [x, z] = [Math.sin(angle), -Math.cos(angle)];
      kit.rod([x * 12, 24, z * 12], [x * 53, 24, z * 53], 6, step === 0 ? kit.paint('#d9362b', 0.4) : rim);
    }
    kit.cyl(0, 0, 17, 6, 38, rim);
    kit.box(-8, -5, 16, 10, 43, 4, kit.paint('#f1f3f6'));
  });
  return { end: { kind: 'pin', y: Y }, update: (state) => turn(wheel, num(state['angle'])) };
};
