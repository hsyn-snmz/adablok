import type { SimulatePart } from '@simulation/part-sim';
import { digitalOut } from '../common/digital-out';
import { follow } from '../common/power';

export const simulate: SimulatePart = (part) => {
  let line = false;
  const output = digitalOut(part, 'out', () => line);
  follow(
    part,
    (_id, value) => {
      line = value > 0;
      output.update();
    },
    'line',
  );
  return { state: () => ({ line, on: output.on() }) };
};
