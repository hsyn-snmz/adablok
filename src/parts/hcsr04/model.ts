import { write, type BuildModel } from '../common/kit';
import { chip, MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip } from '../common/module-model';

const PINS = [0, 20, 40, 60];
const EYES = [-66, 126];
const DEPTH = 88;

export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS });
  pcb(kit, {
    x: -146,
    y: -178,
    width: 352,
    height: 154,
    holes: [
      [-132, -164],
      [192, -164],
    ],
  });
  kit.print(-146, -178, 352, 154, PCB_TOP, (pen) => {
    pinNames(pen, ['VCC', 'Trig', 'Echo', 'GND'], PINS, -34);
    write(pen, 'T', -128, -34, 15);
    write(pen, 'R', 188, -34, 15);
  });
  chip(kit, { x: 6, y: -160, width: 48, height: 22 });
  for (const x of EYES) {
    kit.cyl(x, -102, 61, PCB_TOP, DEPTH, kit.metal);
    kit.cyl(x, -102, 52, PCB_TOP + DEPTH - 1, 1.6, kit.paint('#2a3039', 0.7));
    kit.print(x - 52, -154, 104, 104, PCB_TOP + DEPTH + 1, (pen) => {
      pen.beginPath();
      pen.arc(x, -102, 50, 0, 7);
      pen.clip();
      pen.strokeStyle = '#7a848f';
      pen.lineWidth = 1.6;
      for (let d = -48; d <= 48; d += 8) pen.stroke(new Path2D(`M${x + d} -154V-50M${x - 52} ${-102 + d}H${x + 52}`));
      pen.fillStyle = '#a9b2ba';
      pen.beginPath();
      pen.arc(x, -102, 17, 0, 7);
      pen.fill();
    });
  }
  const sound = kit.waves(EYES[0]!, -102, PCB_TOP + DEPTH + 12, [30, 44], '#4da6ff');
  return { end: MODULE_PIN, update: (state) => sound(Boolean(state['active'])) };
};
