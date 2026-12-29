import type { SimulatePart } from '@simulation/part-sim';
import { digitalOut } from '../common/digital-out';
import { follow } from '../common/power';

export const simulate: SimulatePart = (part) => {
  let obstacle = false;
  const output = digitalOut(part, 'out', () => obstacle);
  follow(
    part,
    (_id, value) => {
      obstacle = value > 0;
      output.update();
    },
    'obstacle',
  );
  return { state: () => ({ obstacle, on: output.on() }) };
};
