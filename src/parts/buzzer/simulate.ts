import type { SimulatePart } from '@simulation/part-sim';

const LOWEST = 25;

/** The disc makes a sound only while its voltage changes. */
export const simulate: SimulatePart = (part) => {
  part.resistor('plus', 'minus', 1000);
  let high = false;
  let first = 0;
  let last = -Infinity;
  let waves = 0;
  let frequency = 0;
  part.onSettle(() => {
    const now = Math.abs(part.volts('plus', 'minus')) > 1.5;
    if (now === high) return;
    high = now;
    if (!high) return;
    last = part.now();
    if (waves === 0) first = last;
    waves++;
  });
  return {
    state: () => {
      if (waves > 1) frequency = ((waves - 1) * 1e6) / (last - first);
      // The next measurement starts at the last wave.
      if (waves > 0) {
        first = last;
        waves = 1;
      }
      if (part.now() - last > 1e6 / LOWEST) {
        frequency = 0;
        waves = 0;
      }
      return { playing: frequency > 0, frequency: Math.round(frequency) };
    },
  };
};
