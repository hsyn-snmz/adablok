import { Shape } from 'three';
import { num } from '../art-types';
import { turn, write, type BuildModel } from '../common/kit';

const Y = 14;

export const model: BuildModel = (kit) => {
  for (const x of [0, 40]) kit.box(x - 4, -56, 8, 58, Y - 1.5, 3, kit.metal, { r: 0.5 });
  kit.box(-14, -56, 68, 22, 6, 18, kit.paint('#f1f3f6'));
  kit.print(-14, -56, 68, 22, 24, (pen) => write(pen, 'M', 20, -39, 15, '#1b2036'));
  kit.cyl(20, -112, 62, 0, 104, kit.metal);
  kit.cyl(20, -112, 26, 104, 5, kit.paint('#aeb6bf', 0.4, 0.8));
  kit.cyl(20, -112, 5, 109, 26, kit.metal);
  const fan = kit.moving(20, 126, -112, () => {
    const blade = new Shape();
    blade.moveTo(0, -8);
    blade.bezierCurveTo(-34, -22, -46, -62, -22, -84);
    blade.bezierCurveTo(0, -88, 14, -50, 0, -8);
    for (const angle of [0, 120, 240]) {
      const mesh = kit.slab(blade, -2, 4, kit.paint('#f7b90f', 0.4));
      mesh.rotation.y = (-angle * Math.PI) / 180;
    }
    kit.cyl(0, 0, 13, -8, 20, kit.paint('#d9362b', 0.4), 9);
  });
  return { end: { kind: 'pin', y: Y }, update: (state) => turn(fan, num(state['angle'])) };
};
