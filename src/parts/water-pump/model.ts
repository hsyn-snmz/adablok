import type { BuildModel } from '../common/kit';
import { CABLE, cables } from '../common/module-model';

const TOP = 72;

/** A small pump with a clear hose; water runs out of the hose while it works. */
export const model: BuildModel = (kit) => {
  cables(
    kit,
    [
      [4, 28],
      [36, 28],
    ],
    -48,
    [0, 40],
  );
  const grey = kit.paint('#d5dce3', 0.35);
  kit.box(-36, -138, 112, 92, 0, TOP, kit.paint('#f1f4f6', 0.35), { r: 16, bevel: 5 });
  kit.cyl(20, -92, 31, TOP, 5, grey);
  kit.print(-12, -124, 64, 64, TOP + 5, (pen) => {
    pen.fillStyle = '#2d86de';
    pen.fill(new Path2D('M20 -114C32 -98 36 -92 36 -85A16 16 0 0 1 4 -85C4 -92 8 -98 20 -114z'));
  });
  kit.rod([20, 38, -166], [20, 38, -134], 11, grey);
  const way: [number, number, number][] = [
    [20, 38, -156],
    [20, 44, -190],
    [28, 78, -226],
    [62, 104, -240],
    [100, 92, -230],
    [116, 66, -208],
  ];
  kit.tube(way, 11, kit.clear('#d5e4f0', 0.45), 48);
  // Drops that move along show that the water runs.
  const water = kit.ownPaint('#3e9bef', 0.2);
  const flow = kit.moving(0, 0, 0, () => {
    kit.tube([...way, [118, 34, -192], [118, 3, -184]], 6.5, water, 64);
    kit.ball(116, 1, -176, [32, 3, 22], water);
  });
  const drops = kit.moving(0, 0, 0, () => {
    for (let index = 0; index < 5; index++)
      kit.ball(116 + index * 0.4, 62 - index * 13, -206 + index * 4.5, [5, 6.5, 5], kit.paint('#d8edff', 0.2));
  });
  flow.visible = drops.visible = false;
  return {
    end: CABLE,
    update: (state) => {
      flow.visible = drops.visible = state['on'] === true;
      drops.position.y = -((Number(state['flow'] ?? 0) % 24) / 24) * 13;
      drops.position.z = ((Number(state['flow'] ?? 0) % 24) / 24) * 4.5;
    },
  };
};
