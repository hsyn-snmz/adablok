import { num } from '../art-types';
import { roundRect, write, type BuildModel } from '../common/kit';
import { smallLight } from '../common/module-model';

const BOTTOM = ['D13', '3V3', 'REF', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', '5V', 'RST', 'GND', 'VIN'];
const TOP = ['D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'GND', 'RST', 'RX0', 'TX1'];
const LIGHTS = { tx: 196, rx: 214, power: 232, led13: 250 };
const PCB = 32;

export const model: BuildModel = (kit) => {
  const { metal, black, gold } = kit;
  kit.slab(roundRect(-37, -131, 354, 142, 6), PCB - 12, 12, kit.paint('#0b7580', 0.45), 0.8);
  for (const z of [-120, 0]) {
    kit.box(-10, z - 10, 300, 20, 0, 20, black, { r: 1.5 });
    BOTTOM.forEach((_, i) => {
      kit.box(20 * i - 2.5, z - 2.5, 5, 5, -10, 12, gold, { r: 0.5 });
      kit.cyl(20 * i, z, 6, PCB, 1.5, gold);
      kit.box(20 * i - 2.5, z - 2.5, 5, 5, PCB, 7, metal, { r: 0.5 });
    });
  }
  kit.print(-37, -131, 354, 142, PCB, (pen) => {
    TOP.forEach((name, i) => write(pen, name, 20 * i, -101, 8.7));
    BOTTOM.forEach((name, i) => write(pen, name, 20 * i, -12, 8.7));
    write(pen, 'NANO', 146, -55, 17, '#fff', 700);
    for (const [name, x] of [
      ['TX', LIGHTS.tx],
      ['RX', LIGHTS.rx],
      ['ON', LIGHTS.power],
      ['L', LIGHTS.led13],
    ] as const)
      write(pen, name, x, -83, 8.4);
  });
  kit.box(-47, -88, 52, 54, PCB, 30, metal, { r: 3 });
  kit.box(-47.6, -80, 3, 38, PCB + 7, 16, kit.paint('#2b3038', 0.8), { r: 0.5 });
  // The chip stands on a corner.
  const chip = kit.moving(82, PCB, -60, () => {
    for (const at of [-15, -9, -3, 3, 9, 15]) {
      kit.box(at - 1.6, -26, 3.2, 52, 0, 2, metal, { r: 0.5 });
      kit.box(-26, at - 1.6, 52, 3.2, 0, 2, metal, { r: 0.5 });
    }
    kit.box(-21, -21, 42, 42, 1, 9, black);
  });
  chip.rotation.y = -Math.PI / 4;
  kit.box(20, -68, 14, 22, PCB, 8, metal, { r: 6 });
  kit.box(196, -50, 36, 24, PCB, 10, metal);
  kit.box(206, -45, 16, 14, PCB + 10, 5, kit.paint('#59626b'), { r: 6 });
  kit.box(268, -85, 42, 60, PCB, 14, black, { r: 1.5 });
  for (const z of [-74, -55, -36])
    for (const x of [279, 299]) kit.box(x - 2.5, z - 2.5, 5, 5, PCB, 48, gold, { r: 0.5 });
  const light = (x: number, color: 'yellow' | 'green') => smallLight(kit, { x, y: -72, color, ground: PCB });
  const lights = {
    tx: light(LIGHTS.tx, 'yellow'),
    rx: light(LIGHTS.rx, 'yellow'),
    power: light(LIGHTS.power, 'green'),
    led13: light(LIGHTS.led13, 'yellow'),
  };
  return {
    end: { kind: 'socket', y: PCB },
    update: (state) => {
      lights.tx(Boolean(state['tx']));
      lights.rx(Boolean(state['rx']));
      lights.power(state['power'] !== false);
      lights.led13(num(state['led13']));
    },
  };
};
