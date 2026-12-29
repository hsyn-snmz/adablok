import type { BuildModel } from '../common/kit';
import { LEAD, LEAD_Y } from '../common/module-model';

export const model: BuildModel = (kit) => {
  for (const x of [0, 20, 40]) kit.rod([x, LEAD_Y, 3], [x, LEAD_Y, -34], 2.4, kit.metal);
  kit.box(-10, -88, 60, 56, LEAD_Y - 14, 26, kit.paint('#23272f', 0.45), { r: 5, bevel: 2 });
  const eye = kit.ownPaint('#3a3150', 0.25);
  kit.ball(20, LEAD_Y + 11, -60, [19, 15, 19], eye);
  const glow = kit.glow(20, LEAD_Y + 28, -60, 110);
  return {
    end: LEAD,
    update: (state) => {
      const receiving = Boolean(state['receiving']);
      eye.emissive.set(receiving ? '#ff3a1c' : '#000');
      glow(receiving ? '#ff5a3c' : null, 0.8);
    },
  };
};
