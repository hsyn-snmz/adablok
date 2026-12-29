import { Color } from 'three';
import { num } from '../art-types';
import type { BuildModel } from '../common/kit';
import { LEAD, leads } from '../common/module-model';
import { bulb } from '../led/bulb';

export const model: BuildModel = (kit) => {
  leads(
    kit,
    [
      [0, 14],
      [20, 24],
      [40, 36],
      [60, 46],
    ],
    -20,
    -56,
  );
  const shine = bulb(kit, { x: 30, foot: -50, radius: 23, height: 76, color: '#eef2f8', opacity: 0.72 });
  const mixed = new Color();
  return {
    end: LEAD,
    update: (state) => {
      const parts = ['red', 'green', 'blue'].map((color) => Math.min(1, num(state[color])));
      const level = Math.max(...parts);
      if (level === 0) return shine(null);
      // Only the proportion makes the colour; the strength makes the glow.
      const [red = 0, green = 0, blue = 0] = parts.map((value) => 0.14 + (0.86 * value) / level);
      shine(`#${mixed.setRGB(red, green, blue, 'srgb').getHexString()}`, level);
    },
  };
};
