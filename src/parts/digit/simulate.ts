import type { SimulatePart } from '@simulation/part-sim';
import { ledBrightness } from '../common/brightness';

const SEGMENTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'];

export const simulate: SimulatePart = (part) => {
  const anode = part.props['common'] === 'anode';
  const lights = SEGMENTS.map((pin) => (anode ? part.led('com1', pin, 1.9, 10) : part.led(pin, 'com1', 1.9, 10)));
  return { state: () => ({ segments: lights.map((light) => ledBrightness(light.read())) }) };
};
