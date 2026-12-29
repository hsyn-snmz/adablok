import { num } from '../art-types';
import type { BuildModel } from '../common/kit';
import { resistorBands } from './art';

const Y = 13;

export const model: BuildModel = (kit, props) => {
  const body = kit.paint('#e6cfa0');
  kit.tube(
    [
      [0, -6, 0],
      [0, 7, 0],
      [5, Y, 0],
      [22, Y, 0],
    ],
    2,
    kit.metal,
    14,
  );
  kit.tube(
    [
      [78, Y, 0],
      [95, Y, 0],
      [100, 7, 0],
      [100, -6, 0],
    ],
    2,
    kit.metal,
    14,
  );
  kit.rod([24, Y, 0], [76, Y, 0], 8.6, body);
  for (const x of [28, 72]) kit.ball(x, Y, 0, [11, 10.8, 10.8], body);
  const bands: [string, number, number][] = resistorBands(num(props['ohms'], 330)).map((color, index) => [
    color,
    [27.5, 43.5, 53.5][index]!,
    [11.2, 9, 9][index]!,
  ]);
  for (const [color, x, radius] of [...bands, ['#cfa02c', 72, 11.2] as const])
    kit.rod([x - 2.6, Y, 0], [x + 2.6, Y, 0], radius, kit.paint(color));
  return { end: { kind: 'leg', y: 0 } };
};
