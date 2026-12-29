import type { SimulatePart } from '@simulation/part-sim';
import { analogOut } from '../common/analog-out';
import { follow } from '../common/power';

/** The first drops change the value a lot, a full sensor stays below 5 volts. */
export const simulate: SimulatePart = (part) => {
  let level = 0;
  const output = analogOut(part, 's', () => 0.68 * Math.sqrt(level / 100));
  follow(
    part,
    (_id, value) => {
      level = value;
      output.update();
    },
    'level',
  );
  return { state: () => ({ level, on: output.on() }) };
};
