import type { SimulatePart } from '@simulation/part-sim';

const LEAST_VOLTS = 2.5;

export const simulate: SimulatePart = (part) => {
  part.resistor('plus', 'minus', 40);
  const volts = part.voltMeter('plus', 'minus');
  let flow = 0;
  let last = part.now();
  return {
    state: () => {
      const seconds = (part.now() - last) / 1e6;
      last = part.now();
      const on = Math.abs(volts.read()) > LEAST_VOLTS;
      // Moves the drops of the drawing.
      if (on) flow = (flow + seconds * 90) % 24;
      return { on, flow: Math.round(flow) };
    },
  };
};
