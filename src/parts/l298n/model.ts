import { write, type BuildModel } from '../common/kit';
import { MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip, SCREW, smallLight, terminal } from '../common/module-model';

const INPUTS = [120, 140, 160, 180, 200, 220];

export const model: BuildModel = (kit) => {
  pcb(kit, {
    x: -46,
    y: -326,
    width: 332,
    height: 302,
    color: 'red',
    holes: [
      [-30, -72],
      [270, -72],
    ],
  });
  pinStrip(kit, { pins: INPUTS });
  terminal(kit, { pins: [0, 32, 64], y: 0 });
  terminal(kit, { pins: [-20, 12], y: -318, up: true });
  terminal(kit, { pins: [228, 260], y: -318, up: true });
  kit.print(-46, -326, 332, 302, PCB_TOP, (pen) => {
    pinNames(pen, ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB'], INPUTS, -34);
    write(pen, '12V', 0, -54, 13);
    write(pen, 'GND', 32, -54, 13);
    write(pen, '5V', 66, -54, 13);
    write(pen, 'OUT1 OUT2', -4, -254, 11);
    write(pen, 'OUT3 OUT4', 240, -254, 11);
  });
  const light = smallLight(kit, { x: 90, y: -80, color: 'red' });
  // The heat sink with the driver in front of it.
  const dark = kit.paint('#1b1f26', 0.4);
  kit.box(46, -250, 150, 18, PCB_TOP, 150, dark);
  for (let index = 0; index < 8; index++) kit.box(50 + index * 18.2, -312, 11, 142, PCB_TOP, 146, dark, { r: 1.5 });
  kit.box(62, -166, 118, 26, PCB_TOP + 14, 96, kit.black);
  for (let index = 0; index < 8; index++) kit.box(68 + index * 14, -154, 4, 4, PCB_TOP, 16, kit.metal, { r: 0.5 });
  kit.print(62, -166, 118, 26, PCB_TOP + 110, (pen) => write(pen, 'L298N', 121, -148, 15, '#d5dbe4'));
  for (const [x, z] of [
    [-6, -170],
    [-6, -124],
    [244, -170],
    [244, -124],
  ] as const) {
    kit.cyl(x, z, 19, PCB_TOP, 62, kit.paint('#23272e', 0.4));
    kit.cyl(x, z, 18, PCB_TOP + 62, 1.5, kit.metal);
  }
  return {
    end: (pin) => (/^(in|en)/.test(pin) ? MODULE_PIN : SCREW),
    update: (state) => light(Boolean(state['on'])),
  };
};
