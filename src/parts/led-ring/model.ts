import { Color, Shape } from 'three';
import { polygon, roundHole, type BuildModel } from '../common/kit';
import { MODULE_PIN, PCB_BOTTOM, PCB_TOP, pinNames, pinStrip } from '../common/module-model';

const PINS = [0, 20, 40];
const MIDDLE = { x: 20, y: -122 };

export const model: BuildModel = (kit) => {
  const board = kit.paint('#262c36', 0.45);
  const ring = new Shape();
  ring.absarc(MIDDLE.x, MIDDLE.y, 86, 0, Math.PI * 2, false);
  ring.holes.push(roundHole(MIDDLE.x, MIDDLE.y, 42));
  kit.slab(ring, PCB_BOTTOM, PCB_TOP - PCB_BOTTOM, board, 0.8);
  kit.box(-8, -46, 56, 22, PCB_BOTTOM, PCB_TOP - PCB_BOTTOM - 0.2, board, { r: 3 });
  pinStrip(kit, { pins: PINS });
  kit.print(-8, -52, 56, 28, PCB_TOP, (pen) => pinNames(pen, ['GND', '5V', 'DI'], PINS, -31));
  const lights = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4;
    const [x, z] = [MIDDLE.x + 64 * Math.sin(angle), MIDDLE.y - 64 * Math.cos(angle)];
    const [c, s] = [14 * Math.cos(angle), 14 * Math.sin(angle)];
    const corners = [
      [x - c + s, z - s - c],
      [x + c + s, z + s - c],
      [x + c - s, z + s + c],
      [x - c - s, z - s + c],
    ] as const;
    kit.slab(polygon(corners), PCB_TOP, 12, kit.paint('#f3f5f9'));
    const lens = kit.ownPaint('#dde2ea', 0.3);
    kit.cyl(x, z, 10.5, PCB_TOP + 11.5, 1.2, lens);
    return { lens, glow: kit.glow(x, PCB_TOP + 20, z, 96) };
  });
  const mixed = new Color();
  return {
    end: MODULE_PIN,
    update: (state) => {
      const pixels = Array.isArray(state['pixels']) ? (state['pixels'] as number[]) : [];
      lights.forEach(({ lens, glow }, index) => {
        const parts = [0, 1, 2].map((color) => pixels[index * 3 + color] ?? 0);
        const most = Math.max(...parts);
        // Only the proportion makes the colour. The eye sees weak light as fairly bright.
        const level = Math.pow(most, 0.4);
        const [red = 0, green = 0, blue = 0] = parts.map((value) => 0.12 + (0.88 * value) / (most || 1));
        mixed.setRGB(red, green, blue, 'srgb');
        lens.color.set('#dde2ea').lerp(mixed, level);
        lens.emissive.copy(mixed);
        lens.emissiveIntensity = level;
        glow(most > 0 ? mixed : null, 0.85 * level);
      });
    },
  };
};
