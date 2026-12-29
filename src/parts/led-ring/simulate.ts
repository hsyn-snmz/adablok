import type { SimulatePart } from '@simulation/part-sim';
import { restAtGround, supply } from '../common/power';

const BITS = 8 * 24;
/** Microseconds: a longer pulse means 1, a shorter one 0. */
const LONG = 0.55;
/** The lights take over what they got after the wire was LOW for this long. */
const LATCH = 50;
/** Each of the three colours takes about 20 mA at full strength, the chip itself about 1 mA. */
const FULL = 0.02;
const REST = 0.001;

/** The lights measure how long the wire stays HIGH; nothing here knows the library. */
export const simulate: SimulatePart = (part) => {
  const on = supply(part, 5 / (8 * REST));
  const load = part.resistor('vcc', 'gnd', Infinity);
  restAtGround(part, 'di');
  const coming = new Uint8Array(BITS / 8);
  let shown = new Uint8Array(BITS / 8);
  let count = 0;
  let raisedAt = -1;
  let fellAt = -Infinity;

  const take = () => {
    if (count === 0 || part.now() - fellAt < LATCH) return;
    count = 0;
    shown = coming.slice();
    const sum = shown.reduce((total, value) => total + value, 0);
    load.set(sum === 0 ? Infinity : 5 / ((sum / 255) * FULL));
  };
  part.onChange('di', (high) => {
    if (!on()) return;
    if (high) {
      take();
      raisedAt = part.now();
    } else if (raisedAt >= 0) {
      fellAt = part.now();
      if (count < BITS) {
        const mask = 128 >> (count & 7);
        const place = count >> 3;
        coming[place] = fellAt - raisedAt > LONG ? coming[place]! | mask : coming[place]! & ~mask;
        if (++count === BITS) part.after(LATCH + 1, take);
      }
    }
  });
  return {
    state: () => {
      if (!on()) {
        // Without power the lights forget their colours.
        coming.fill(0);
        shown.fill(0);
        count = 0;
      }
      take();
      // The wire brings green first.
      return { pixels: Array.from(shown, (_, index) => shown[index + ([1, -1, 0][index % 3] ?? 0)]! / 255) };
    },
  };
};
