import { write, type BuildModel } from '../common/kit';
import { CABLE, cables } from '../common/module-model';

const TOP = 92;

export const model: BuildModel = (kit) => {
  const [dark, orange] = [kit.paint('#1b1f27', 0.35), kit.paint('#f0912b', 0.35)];
  kit.box(-50, -238, 140, 170, 0, TOP, dark, { r: 8, bevel: 4 });
  kit.box(-50, -326, 140, 90, 0, TOP + 0.3, orange, { r: 8, bevel: 4 });
  kit.box(-50, -240, 140, 9, 0, TOP + 0.6, kit.paint('#ffd35c', 0.4), { r: 0.9 });
  kit.print(-50, -326, 140, 258, TOP + 1, (pen) => {
    write(pen, '9V', 20, -264, 50, '#fff', 700);
    pen.fillStyle = '#ffd35c';
    pen.fill(new Path2D('M26 -206L0 -158H18L12 -116L42 -168H22z'));
    write(pen, '−', -14, -78, 32, '#c9d0d6');
    write(pen, '+', 54, -78, 32, '#ff7b70');
  });
  for (const x of [-14, 54]) kit.rod([x, 46, -70], [x, 46, -60], 15, kit.metal);
  kit.box(-40, -62, 120, 12, 14, 64, kit.black, { r: 3, bevel: 2 });
  cables(
    kit,
    [
      [-14, 40],
      [54, 40],
    ],
    -52,
    [0, 40],
  );
  return { end: CABLE };
};
