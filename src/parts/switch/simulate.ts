import type { SimulatePart } from '@simulation/part-sim';
import { follow } from '../common/power';

export const simulate: SimulatePart = (part) => {
  const left = part.resistor('common', 'left', Infinity);
  const right = part.resistor('common', 'right', Infinity);
  let on = false;
  follow(
    part,
    (_id, value) => {
      on = value > 0;
      left.set(on ? 0.05 : Infinity);
      right.set(on ? Infinity : 0.05);
    },
    'on',
  );
  return { state: () => ({ on }) };
};
