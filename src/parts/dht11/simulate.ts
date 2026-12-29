import type { SimulatePart } from '@simulation/part-sim';
import { supply } from '../common/power';

const START_LOW = 17_000;
/** It needs a second between two measurements. */
const REST = 1_000_000;

export const simulate: SimulatePart = (part) => {
  const on = supply(part);
  part.resistor('data', 'vcc', 10_000);
  const data = part.driver('data');
  let lowSince = -1;
  let sending = false;
  let readAt = -Infinity;

  const send = () => {
    sending = true;
    readAt = part.now();
    const bytes = [Math.round(part.control('humidity')), 0, Math.round(part.control('temperature')), 0];
    bytes.push(bytes.reduce((sum, byte) => sum + byte, 0) & 0xff);
    const steps: [low: boolean, microseconds: number][] = [
      [false, 30],
      [true, 80],
      [false, 80],
    ];
    for (const byte of bytes)
      for (let bit = 7; bit >= 0; bit--) steps.push([true, 50], [false, (byte >> bit) & 1 ? 70 : 26]);
    steps.push([true, 50]);
    const next = (index: number) => {
      const step = steps[index];
      data.set(step?.[0] ? 0 : null);
      if (step) part.after(step[1], () => next(index + 1));
      else sending = false;
    };
    next(0);
  };
  part.onChange('data', (high) => {
    if (sending) return;
    const now = part.now();
    if (!high) lowSince = now;
    else if (lowSince >= 0 && now - lowSince >= START_LOW && now - readAt >= REST && on()) send();
  });
  return { state: () => ({ on: on() }) };
};
