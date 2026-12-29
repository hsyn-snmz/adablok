import type { SimulatePart } from '@simulation/part-sim';
import { follow } from '../common/power';

/** From about 1 megaohm in the dark to 300 ohms in bright light. */
const ohmsAt = (light: number) => 10 ** (6 - 0.035 * light);

export const simulate: SimulatePart = (part) => {
  const resistor = part.resistor('a', 'b', ohmsAt(50));
  let light = 50;
  follow(part, (_id, value) => resistor.set(ohmsAt((light = value))), 'light');
  return { state: () => ({ light }) };
};
