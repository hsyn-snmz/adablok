import type { SimulatePart } from '@simulation/part-sim';
import { analogOut } from '../common/analog-out';
import { follow } from '../common/power';

/** Dry earth gives a high value, wet earth a low one. */
export const simulate: SimulatePart = (part) => {
  let moisture = 0;
  const output = analogOut(part, 'ao', () => 0.98 - 0.0068 * moisture);
  follow(
    part,
    (_id, value) => {
      moisture = value;
      output.update();
    },
    'moisture',
  );
  return { state: () => ({ moisture, on: output.on() }) };
};
