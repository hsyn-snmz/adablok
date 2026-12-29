import { num } from '../art-types';
import type { BuildModel } from '../common/kit';
import { LEAD, leads } from '../common/module-model';
import { LED_COLORS, type LedColor } from './art';
import { bulb } from './bulb';

const LIGHT: Record<LedColor, string> = { red: '#ff2a1c', yellow: '#ffc21f', green: '#19d857', blue: '#2f7dff' };

export const model: BuildModel = (kit, props) => {
  const color = props['color'] as LedColor;
  leads(
    kit,
    [
      [0, 12],
      [40, 28],
    ],
    -18,
    -50,
  );
  const shine = bulb(kit, { x: 20, foot: -44, radius: 21, height: 72, color: LED_COLORS[color].body, opacity: 0.8 });
  return {
    end: LEAD,
    update: (state) => {
      const level = num(state['brightness']);
      shine(level > 0 ? LIGHT[color] : null, level);
    },
  };
};
