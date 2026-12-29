import type { SimulatePart } from '@simulation/part-sim';
import { ledBrightness } from '../common/brightness';

const DROP: Record<string, number> = { red: 1.9, yellow: 2, green: 2.1, blue: 3 };

export const simulate: SimulatePart = (part) => {
  const current = part.led('anode', 'cathode', DROP[String(part.props['color'])] ?? 2, 10);
  return { state: () => ({ brightness: ledBrightness(current.read()) }) };
};
