import type { SimulatePart } from '@simulation/part-sim';
import { digitalOut } from '../common/digital-out';
import { follow } from '../common/power';

export const simulate: SimulatePart = (part) => {
  let tilted = false;
  const output = digitalOut(part, 'do', () => tilted);
  follow(
    part,
    (_id, value) => {
      tilted = value > 0;
      output.update();
    },
    'tilted',
  );
  return { state: () => ({ tilted, on: output.on() }) };
};
