import type { SimulatePart } from '@simulation/part-sim';
import { ledBrightness } from '../common/brightness';

const DROP = { red: 1.9, green: 2.8, blue: 3 };

export const simulate: SimulatePart = (part) => {
  const anode = part.props['common'] === 'anode';
  const colors = (Object.keys(DROP) as (keyof typeof DROP)[]).map((color) => ({
    color,
    current: anode ? part.led('common', color, DROP[color], 10) : part.led(color, 'common', DROP[color], 10),
  }));
  return {
    state: () => Object.fromEntries(colors.map(({ color, current }) => [color, ledBrightness(current.read())])),
  };
};
