import type { SimulatePart } from '@simulation/part-sim';

export const simulate: SimulatePart = (part) => {
  part.resistor('a', 'b', Number(part.props['ohms']) || 330);
};
