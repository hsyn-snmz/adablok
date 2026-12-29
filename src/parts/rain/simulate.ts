import type { SimulatePart } from '@simulation/part-sim';
import { analogOut } from '../common/analog-out';
import { follow } from '../common/power';

/** A resistor to VCC holds the output high; drops of water between the lines pull it down. */
export const simulate: SimulatePart = (part) => {
  let wet = 0;
  const output = analogOut(part, 'ao', () => 1 - 0.0072 * wet);
  follow(
    part,
    (_id, value) => {
      wet = value;
      output.update();
    },
    'wet',
  );
  return { state: () => ({ wet, on: output.on() }) };
};
