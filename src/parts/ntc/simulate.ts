import type { SimulatePart } from '@simulation/part-sim';
import { follow } from '../common/power';

const OHMS_AT_25 = 10_000;
const KELVIN = 273.15;

export const simulate: SimulatePart = (part) => {
  const beta = Number(part.props['beta'] ?? 3950);
  const ohmsAt = (celsius: number) => OHMS_AT_25 * Math.exp(beta * (1 / (celsius + KELVIN) - 1 / (25 + KELVIN)));
  const resistor = part.resistor('a', 'b', OHMS_AT_25);
  let temperature = 25;
  follow(part, (_id, value) => resistor.set(ohmsAt((temperature = value))), 'temperature');
  return { state: () => ({ temperature }) };
};
