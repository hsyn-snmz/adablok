import { write, type BuildModel } from '../common/kit';
import { CABLE, cables } from '../common/module-model';

const TOP = 96;

export const model: BuildModel = (kit) => {
  cables(
    kit,
    [
      [14, 40],
      [26, 40],
    ],
    -62,
    [0, 40],
  );
  for (const x of [0, 40]) kit.rod([x, 48, -232], [x, 48, -198], 6, kit.metal);
  kit.box(-50, -202, 140, 140, 0, TOP, kit.paint('#2b313b', 0.45), { r: 16, bevel: 5 });
  kit.print(-50, -202, 140, 140, TOP, (pen) => {
    write(pen, '5V', 20, -112, 42);
    write(pen, '−', -20, -76, 28, '#c9d0d6');
    write(pen, '+', 60, -76, 28, '#ff7b70');
  });
  const light = kit.ownPaint('#36d975');
  light.emissive.set('#36d975');
  kit.cyl(72, -184, 5, TOP - 1, 2, light);
  return { end: CABLE };
};
