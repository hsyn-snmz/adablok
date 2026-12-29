import type { BuildModel } from '../common/kit';

export const model: BuildModel = (kit) => {
  for (const x of [0, 40])
    for (const [z, top] of [
      [0, 2],
      [60, 58],
    ] as const) {
      kit.box(x - 3.5, z - 1.2, 7, 2.4, -8, 20, kit.metal, { r: 0.5 });
      kit.box(x - 3.5, Math.min(z, top), 7, 3, 10, 2.4, kit.metal, { r: 0.5 });
    }
  kit.box(-8, 2, 56, 56, 4, 26, kit.paint('#22262d'), { r: 5 });
  kit.box(-6, 4, 52, 52, 29, 4, kit.metal, { r: 4 });
  for (const x of [2, 38]) for (const z of [11.5, 48.5]) kit.cyl(x, z, 3.4, 33, 1.6, kit.black);
  const cap = kit.moving(20, 33, 30, () => {
    kit.cyl(0, 0, 17, -8, 20, kit.paint('#f7b90f', 0.4), 15.5);
  });
  return {
    end: { kind: 'leg', y: 0 },
    update: (state) => void (cap.position.y = state['pressed'] ? 26 : 33),
  };
};
