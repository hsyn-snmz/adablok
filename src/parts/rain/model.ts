import { num } from '../art-types';
import { roundRect, type BuildModel } from '../common/kit';
import { chip, MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip, smallLight, trimmer } from '../common/module-model';

const PINS = [0, 20, 40];
/** Places of the drops, in the order they fall. */
const DROPS: [x: number, z: number, size: number][] = [
  [-24, 206, 9],
  [52, 262, 11],
  [12, 230, 8],
  [70, 192, 9],
  [-30, 290, 10],
  [30, 300, 9],
  [30, 182, 8],
  [-2, 268, 10],
  [76, 302, 8],
  [-34, 246, 8],
];
const PLATE = 14;

export const model: BuildModel = (kit) => {
  for (const [x, color] of [
    [8, '#d9362b'],
    [32, '#343a46'],
  ] as const)
    kit.tube(
      [
        [x, PCB_TOP + 4, 118],
        [x, PCB_TOP + 6, 134],
        [x, PLATE + 6, 152],
        [x, PLATE + 3, 168],
      ],
      3,
      kit.paint(color),
      18,
    );
  pinStrip(kit, { pins: PINS, up: true });
  pcb(kit, { x: -28, y: 24, width: 96, height: 104 });
  kit.print(-28, 24, 96, 104, PCB_TOP, (pen) => pinNames(pen, ['VCC', 'GND', 'AO'], PINS, 68));
  chip(kit, { x: -18, y: 92, width: 34, height: 22 });
  trimmer(kit, { x: 28, y: 86, size: 32 });
  const light = smallLight(kit, { x: 56, y: 66, color: 'green' });
  kit.slab(roundRect(-54, 156, 148, 172, 8), 4, PLATE - 4, kit.paint('#2b313b', 0.45), 0.8);
  kit.print(-54, 156, 148, 172, PLATE, (pen) => {
    pen.strokeStyle = '#c9d0d6';
    pen.lineWidth = 6;
    pen.lineCap = 'round';
    pen.stroke(
      new Path2D(
        'M-42 168V316M82 168V316M-42 174H66M-42 206H66M-42 238H66M-42 270H66M-42 302H66M82 190H-26M82 222H-26M82 254H-26M82 286H-26M82 316H-26',
      ),
    );
  });
  const water = kit.clear('#5aa9f5', 0.8);
  const drops = DROPS.map(([x, z, size]) =>
    kit.moving(x, PLATE, z, () => {
      kit.ball(0, 0, 0, [size, size * 0.55, size], water);
    }),
  );
  return {
    end: MODULE_PIN,
    update: (state, props) => {
      const wet = num(state['wet'], num(props['wet'])) / 100;
      drops.forEach((drop, index) => {
        drop.visible = index < Math.ceil(wet * DROPS.length);
        drop.scale.x = 1 + 0.5 * wet;
      });
      light(Boolean(state['on']));
    },
  };
};
