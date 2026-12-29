import type { SimulatePart } from '@simulation/part-sim';

const FREQUENCY = 2300;

/** It has its own oscillator: any voltage makes the same tone. */
export const simulate: SimulatePart = (part) => {
  part.resistor('plus', 'minus', 200);
  const volts = part.voltMeter('plus', 'minus');
  return {
    state: () => {
      const playing = volts.read() > 1.5;
      return { playing, frequency: playing ? FREQUENCY : 0 };
    },
  };
};
