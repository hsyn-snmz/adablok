import type { SimulatePart } from '@simulation/part-sim';
import { restAtGround, supply } from '../common/power';

const MICROSECONDS_PER_CM = 58.3;
const FARTHEST = 400;
const NOTHING = 38_000;

export const simulate: SimulatePart = (part) => {
  const on = supply(part, 350);
  const echo = part.driver('echo');
  restAtGround(part, 'echo');
  let raisedAt = -1;
  let busy = false;
  let pings = 0;
  part.onSettle(() => {
    if (!busy) echo.set(on() ? 0 : null);
  });
  part.onChange('trig', (high) => {
    if (high) raisedAt = part.now();
    else if (!busy && on() && raisedAt >= 0 && part.now() - raisedAt >= 8) {
      busy = true;
      pings++;
      const distance = part.control('distance');
      part.after(460, () => {
        echo.set(5);
        part.after(distance > FARTHEST ? NOTHING : distance * MICROSECONDS_PER_CM, () => {
          busy = false;
          echo.set(0);
        });
      });
    }
  });
  let shown = 0;
  return {
    state: () => {
      const active = pings !== shown;
      shown = pings;
      return { on: on(), active };
    },
  };
};
