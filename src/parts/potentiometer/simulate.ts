import type { SimulatePart } from '@simulation/part-sim';
import { follow } from '../common/power';

const OHMS = 10_000;

export const simulate: SimulatePart = (part) => {
  const lower = part.resistor('a', 'middle', OHMS / 2);
  const upper = part.resistor('middle', 'b', OHMS / 2);
  let turn = 50;
  follow(
    part,
    (_id, value) => {
      turn = value;
      lower.set(Math.max(1, (OHMS * value) / 100));
      upper.set(Math.max(1, OHMS * (1 - value / 100)));
    },
    'turn',
  );
  return { state: () => ({ turn }) };
};
