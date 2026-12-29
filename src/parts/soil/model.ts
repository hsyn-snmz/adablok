import { Color } from 'three';
import { num } from '../art-types';
import { polygon, type BuildModel } from '../common/kit';
import { chip, MODULE_PIN, PCB_BOTTOM, PCB_TOP, pinNames, pinStrip } from '../common/module-model';

const PINS = [0, 20, 40];
const [DRY, WET] = [new Color('#9a673e'), new Color('#3b2413')];

/** The tips of the sensor lie in some earth. */
export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS, up: true });
  const outline = [
    [-32, 24],
    [72, 24],
    [78, 30],
    [78, 120],
    [70, 132],
    [70, 286],
    [58, 302],
    [46, 286],
    [46, 136],
    [-6, 136],
    [-6, 286],
    [-18, 302],
    [-30, 286],
    [-30, 132],
    [-38, 120],
    [-38, 30],
  ] as const;
  kit.slab(polygon(outline), PCB_BOTTOM, PCB_TOP - PCB_BOTTOM, kit.paint('#262c36', 0.45), 0.8);
  kit.print(-38, 24, 116, 278, PCB_TOP, (pen) => {
    pinNames(pen, ['VCC', 'GND', 'AO'], PINS, 78);
    pen.strokeStyle = '#e3c56f';
    pen.lineWidth = 9;
    pen.lineCap = 'round';
    pen.stroke(new Path2D('M-18 146V276M58 146V276'));
  });
  chip(kit, { x: -8, y: 88, width: 56, height: 24 });
  const earth = kit.ownPaint('#9a673e', 1);
  kit.box(-50, 200, 140, 118, 0, PCB_BOTTOM - 1, earth, { r: 12 });
  kit.ball(20, PCB_BOTTOM - 4, 274, [76, 34, 52], earth);
  for (const [x, z, size] of [
    [-30, 240, 9],
    [70, 236, 10],
    [-36, 290, 8],
    [78, 292, 9],
    [22, 226, 9],
  ] as const)
    kit.ball(x, PCB_BOTTOM - 2, z, [size, size * 0.8, size], earth);
  return {
    end: MODULE_PIN,
    update: (state, props) =>
      void earth.color.lerpColors(DRY, WET, num(state['moisture'], num(props['moisture'], 30)) / 100),
  };
};
