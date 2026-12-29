import type { SimulatePart } from '@simulation/part-sim';

export const simulate: SimulatePart = (part) => {
  part.battery('plus', 'minus', 5, 0.1);
};
