import { num } from '../art-types';
import { polygon, turn, write, type BuildModel } from '../common/kit';
import { roundRect } from '../common/kit';

const BODY = 116;
const CABLES = [
  { x: 0, color: '#7a4a24', from: 34 },
  { x: 20, color: '#d9362b', from: 42 },
  { x: 40, color: '#f08a1d', from: 50 },
];

export const model: BuildModel = (kit) => {
  const blue = kit.paint('#2f78d8', 0.35);
  for (const { x, color, from } of CABLES)
    kit.tube(
      [
        [from, 22, -86],
        [from, 14, -76],
        [(from + x) / 2, 10, -56],
        [x, 14, -40],
        [x, 14, -26],
      ],
      4,
      kit.paint(color),
      24,
    );
  kit.box(-11, -32, 62, 34, 4, 20, kit.black);
  kit.box(-40, -182, 180, 94, 0, BODY, blue, { r: 5, bevel: 3 });
  const wings = roundRect(-68, -166, 236, 62, 5);
  kit.slab(wings, BODY - 34, 10, kit.paint('#1b57af', 0.4));
  for (const x of [-55, 155]) kit.cyl(x, -135, 7, BODY - 24, 1, kit.paint('#e9eaf4'));
  kit.print(64, -148, 62, 28, BODY, (pen) => {
    pen.fillStyle = '#f1f3f6';
    pen.fillRect(64, -148, 62, 28);
    write(pen, 'SERVO', 95, -129, 14, '#1b2036');
  });
  kit.cyl(8, -134, 36, BODY, 14, blue);
  kit.cyl(8, -134, 12, BODY + 14, 8, kit.paint('#f7f8fa'));
  const horn = kit.moving(8, BODY + 20, -134, () => {
    const white = kit.paint('#f7f8fa', 0.4);
    kit.slab(
      polygon([
        [-18, 0],
        [-9, -88],
        [0, -99],
        [9, -88],
        [18, 0],
        [11, 14],
        [0, 18],
        [-11, 14],
      ]),
      0,
      9,
      white,
    );
    for (const z of [-88, -72, -56, -40]) kit.cyl(0, z, 3.4, 8.6, 0.8, kit.paint('#8d97a5'));
    kit.cyl(0, 0, 9, 9, 4, kit.metal);
  });
  return {
    end: { kind: 'pin', y: 14 },
    update: (state) => turn(horn, 90 - num(state['angle'], 90)),
  };
};
