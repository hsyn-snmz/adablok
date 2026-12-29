import type { SimulatePart } from '@simulation/part-sim';
import { restAtGround, supply } from '../common/power';

/** The module works with 3.3 volts inside; the board reads that as HIGH. */
const HIGH = 3.3;
/** The output stays on this long after the last movement; real modules have a screw for it. */
const HOLD = 3_000_000;

export const simulate: SimulatePart = (part) => {
  const on = supply(part);
  const output = part.driver('out');
  restAtGround(part, 'out');
  let moving = false;
  let seen = false;
  let timer: { cancel(): void } | undefined;
  const update = () => output.set(on() ? (seen ? HIGH : 0) : null);
  part.onSettle(update);
  part.onControl((_id, value) => {
    moving = value > 0;
    timer?.cancel();
    if (moving) seen = on();
    else if (seen)
      timer = part.after(HOLD, () => {
        seen = false;
        update();
      });
    update();
  });
  return { state: () => ({ moving, seen: seen && on(), on: on() }) };
};
