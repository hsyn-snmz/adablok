import type { SimulatePart } from '@simulation/part-sim';
import { supply } from '../common/power';

const SHORTEST = 544;
const LONGEST = 2400;
/** Degrees in a second. */
const SPEED = 500;

export const simulate: SimulatePart = (part) => {
  const on = supply(part, 150);
  let raisedAt = -1;
  let target: number | null = null;
  let angle = 90;
  let last = part.now();
  part.onChange('signal', (high) => {
    if (high) raisedAt = part.now();
    else if (raisedAt >= 0) {
      const width = part.now() - raisedAt;
      if (width > 400 && width < 2700)
        target = Math.min(180, Math.max(0, ((width - SHORTEST) / (LONGEST - SHORTEST)) * 180));
    }
  });
  return {
    state: () => {
      const now = part.now();
      const reach = ((now - last) / 1e6) * SPEED;
      last = now;
      if (target !== null && on()) angle += Math.min(reach, Math.max(-reach, target - angle));
      return { angle: Math.round(angle) };
    },
  };
};
