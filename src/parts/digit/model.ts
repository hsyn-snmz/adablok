import type { BuildModel } from '../common/kit';
import { segments } from './segments';

const TOP = 60;
const DARK: number[] = [];

export const model: BuildModel = (kit) => {
  for (const x of [0, 20, 40, 60, 80])
    for (const z of [0, -120]) kit.box(x - 2, z - 2, 4, 4, -8, 16, kit.metal, { r: 0.5 });
  kit.box(-12, -133, 104, 142, 4, TOP - 6, kit.paint('#e4e7ec'), { r: 3 });
  kit.box(-12, -133, 104, 142, TOP - 3, 3, kit.paint('#2a2e36', 0.4), { r: 3 });
  const show = segments(kit, { y: TOP });
  return {
    end: { kind: 'leg', y: 0 },
    update: (state) => show((state['segments'] as number[] | undefined) ?? DARK),
  };
};
