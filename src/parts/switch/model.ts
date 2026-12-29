import type { BuildModel } from '../common/kit';
import { LEAD, LEAD_Y } from '../common/module-model';

export const model: BuildModel = (kit) => {
  for (const x of [0, 20, 40]) kit.rod([x, LEAD_Y, 3], [x, LEAD_Y, -22], 2.6, kit.metal);
  kit.box(-28, -58, 96, 40, 6, 36, kit.metal, { r: 3 });
  kit.box(-12, -59, 64, 6, 12, 24, kit.paint('#1a1d23'), { r: 0.5 });
  const slider = kit.moving(0, 0, 0, () => {
    kit.box(-4, -82, 32, 28, 13, 22, kit.paint('#343a45', 0.45), { r: 3 });
    for (const x of [4, 12, 20]) kit.box(x - 1.2, -78, 2.4, 20, 35, 1.4, kit.paint('#6b7482'), { r: 0.5 });
  });
  return {
    end: LEAD,
    update: (state) => void (slider.position.x = state['on'] ? -6 : 22),
  };
};
