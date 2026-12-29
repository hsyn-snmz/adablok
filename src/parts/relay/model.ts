import { write, type BuildModel } from '../common/kit';
import { MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip, SCREW, smallLight, terminal } from '../common/module-model';

const PINS = [0, 20, 40];
const TOP = PCB_TOP + 118;

export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS });
  pcb(kit, { x: -44, y: -302, width: 128, height: 278 });
  kit.print(-44, -302, 128, 278, PCB_TOP, (pen) => {
    pinNames(pen, ['GND', 'VCC', 'IN'], PINS, -34);
    ['NC', 'COM', 'NO'].forEach((name, index) => write(pen, name, -20 + 40 * index, -232, 12));
  });
  const power = smallLight(kit, { x: 64, y: -58, color: 'red' });
  const light = smallLight(kit, { x: 64, y: -38, color: 'green' });
  terminal(kit, { pins: [-20, 20, 60], y: -294, up: true, color: 'green' });
  kit.box(-34, -222, 108, 142, PCB_TOP, 118, kit.paint('#2f78d8', 0.35), { r: 5, bevel: 3 });
  const contact = (on: boolean) =>
    kit.print(-34, -222, 108, 142, TOP, (pen) => {
      pen.strokeStyle = '#fff';
      pen.lineWidth = 4.5;
      pen.lineCap = 'round';
      pen.stroke(new Path2D(`M20 -112V-136L${on ? 50 : -10} -170M-12 -176V-194M52 -176V-194`));
      pen.fillStyle = '#fff';
      pen.beginPath();
      pen.arc(20, -110, 5, 0, 7);
      pen.fill();
    });
  const pictures = { off: kit.moving(0, 0, 0, () => contact(false)), on: kit.moving(0, 0, 0, () => contact(true)) };
  return {
    end: (pin) => (['gnd', 'vcc', 'in'].includes(pin) ? MODULE_PIN : SCREW),
    update: (state) => {
      const on = Boolean(state['on']);
      power(Boolean(state['powered']));
      light(on);
      pictures.on.visible = on;
      pictures.off.visible = !on;
    },
  };
};
