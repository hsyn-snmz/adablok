import { Color } from 'three';
import { num } from '../art-types';
import type { BuildModel } from '../common/kit';
import { LEAD, leads } from '../common/module-model';

const [DARK, BRIGHT] = [new Color('#7d6137'), new Color('#f3c98a')];

export const model: BuildModel = (kit) => {
  leads(
    kit,
    [
      [0, 8],
      [40, 32],
    ],
    -24,
    -46,
  );
  const face = kit.ownPaint('#f3c98a', 0.35);
  kit.cyl(20, -50, 29, 16, 14, kit.paint('#b5651d'));
  kit.cyl(20, -50, 28, 30, 3, face, 27);
  kit.print(-9, -79, 58, 58, 33, (pen) => {
    pen.strokeStyle = '#c2410c';
    pen.lineWidth = 3.4;
    pen.lineCap = 'round';
    pen.stroke(
      new Path2D('M4 -68H36M4 -68Q-2 -64 4 -61H36Q42 -57 36 -54H4Q-2 -50 4 -47H36Q42 -43 36 -40H4Q-2 -36 4 -34H34'),
    );
  });
  return {
    end: LEAD,
    update: (state, props) =>
      void face.color.lerpColors(DARK, BRIGHT, num(state['light'], num(props['light'], 60)) / 100),
  };
};
