import { num } from '../art-types';
import { write, type BuildModel } from '../common/kit';
import { LEAD, LEAD_Y, leads } from '../common/module-model';
import { COLD, HOT, warmth } from '../ntc/model';

/** The flat side looks to the front. */
export const model: BuildModel = (kit) => {
  leads(
    kit,
    [
      [0, 6],
      [20, 20],
      [40, 34],
    ],
    -20,
    -44,
  );
  const body = kit.ownPaint('#262b34', 0.45);
  const round = Array.from({ length: 17 }, (_, step): [number, number] => {
    const angle = Math.PI + (step * Math.PI) / 16;
    return [20 + 30 * Math.cos(angle), LEAD_Y + 10 + 32 * Math.sin(angle)];
  });
  kit.prism([...round, [50, LEAD_Y + 12], [-10, LEAD_Y + 12]], -90, 50, body);
  kit.print(-10, -90, 60, 50, LEAD_Y + 12, (pen) => write(pen, 'LM35', 20, -58, 16));
  return {
    end: LEAD,
    update: (state, props) =>
      void body.color.lerpColors(COLD, HOT, 0.7 * warmth(num(state['temperature'], num(props['temperature'], 25)))),
  };
};
