import { Color } from 'three';
import { num } from '../art-types';
import { write, type BuildModel } from '../common/kit';
import { LEAD, LEAD_Y, leads } from '../common/module-model';

export const COLD = new Color('#262b34');
export const HOT = new Color('#e0482a');
export const warmth = (temperature: number) => Math.min(1, Math.max(0, (temperature - 25) / 60));

export const model: BuildModel = (kit) => {
  leads(
    kit,
    [
      [0, 10],
      [40, 30],
    ],
    -22,
    -46,
  );
  const body = kit.ownPaint('#262b34', 0.4);
  kit.ball(20, LEAD_Y, -49, [24, 11, 22], body);
  kit.print(4, -58, 32, 18, LEAD_Y + 10.4, (pen) => write(pen, '103', 20, -44, 14));
  return {
    end: LEAD,
    update: (state, props) =>
      void body.color.lerpColors(COLD, HOT, 0.8 * warmth(num(state['temperature'], num(props['temperature'], 25)))),
  };
};
