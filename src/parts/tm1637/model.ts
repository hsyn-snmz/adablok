import { num } from '../art-types';
import type { BuildModel } from '../common/kit';
import { MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip } from '../common/module-model';
import { segments } from '../digit/segments';

const PINS = [0, 20, 40, 60];
const TOP = PCB_TOP + 50;

export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS });
  pcb(kit, {
    x: -120,
    y: -200,
    width: 300,
    height: 176,
    holes: [
      [-106, -186],
      [166, -186],
      [-106, -38],
      [166, -38],
    ],
  });
  kit.print(-120, -200, 300, 176, PCB_TOP, (pen) => pinNames(pen, ['CLK', 'DIO', 'VCC', 'GND'], PINS, -34));
  kit.box(-108, -172, 276, 112, PCB_TOP, 47, kit.paint('#e4e7ec'), { r: 3 });
  kit.box(-108, -172, 276, 112, TOP - 3, 3, kit.paint('#23272e', 0.4), { r: 3 });
  const digits = [-96, -34, 40, 102].map((x) => segments(kit, { x, z: -66, y: TOP, scale: 0.82 }));
  const colon = kit.ownPaint('#5a2a2a');
  for (const z of [-128, -98]) kit.cyl(32, z, 4.5, TOP - 1, 2, colon).castShadow = false;
  return {
    end: MODULE_PIN,
    update: (state) => {
      const level = num(state['level']);
      const bytes = (state['segments'] as number[] | undefined) ?? [];
      const strength = level > 0 ? 0.35 + 0.65 * level : 0;
      digits.forEach((show, index) =>
        show(Array.from({ length: 7 }, (_, bit) => (((bytes[index] ?? 0) >> bit) & 1) * strength)),
      );
      const lit = level > 0 && ((bytes[1] ?? 0) & 0x80) > 0;
      colon.color.set(lit ? '#ff4433' : '#5a2a2a');
      colon.emissive.set(lit ? '#ff3322' : '#000');
    },
  };
};
