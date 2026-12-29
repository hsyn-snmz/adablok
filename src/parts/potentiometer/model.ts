import { num } from '../art-types';
import { turn, type BuildModel } from '../common/kit';
import { LEAD, LEAD_Y } from '../common/module-model';

const RANGE = 270;

export const model: BuildModel = (kit) => {
  for (const x of [0, 40, 80]) kit.box(x - 4, -40, 8, 43, LEAD_Y - 1.5, 3, kit.metal, { r: 0.5 });
  kit.box(-20, -42, 120, 24, 12, 16, kit.paint('#b98955'));
  kit.cyl(40, -82, 62, 8, 36, kit.metal);
  kit.print(-24, -146, 128, 128, 44, (pen) => {
    pen.translate(40, -82);
    pen.fillStyle = '#4b535c';
    for (let step = 0; step <= 10; step++) {
      pen.save();
      pen.rotate(((-RANGE / 2 + (RANGE / 10) * step) * Math.PI) / 180);
      pen.fillRect(-1.2, -57, 2.4, 8);
      pen.restore();
    }
  });
  const knob = kit.moving(40, 44, -82, () => {
    kit.cyl(0, 0, 41, 0, 44, kit.paint('#23272f', 0.45), 38);
    kit.box(-3, -36, 6, 26, 43, 2, kit.paint('#ffd35c'), { r: 2.5 });
  });
  return {
    end: LEAD,
    update: (state, props) => turn(knob, -RANGE / 2 + (RANGE / 100) * num(state['turn'], num(props['turn'], 50))),
  };
};
