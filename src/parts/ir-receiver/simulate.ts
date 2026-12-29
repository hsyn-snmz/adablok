import type { SimulatePart } from '@simulation/part-sim';
import { supply } from '../common/power';

const REPEAT = 110_000;

/** The remote control sends in the NEC form; the receiver gives LOW while it sees light. */
export const simulate: SimulatePart = (part) => {
  const on = supply(part);
  const out = part.driver('out');
  let key = 0;
  let sent = 0;
  let sending = false;
  let light = false;
  const show = () => out.set(on() ? (light ? 0 : 5) : null, 500);
  part.onSettle(show);

  const play = (times: number[], done: () => void, index = 0) => {
    light = index % 2 === 0 && index < times.length;
    show();
    if (index < times.length) part.after(times[index]!, () => play(times, done, index + 1));
    else done();
  };
  const send = () => {
    if (key === 0) {
      sending = false;
      return;
    }
    sending = true;
    const from = part.now();
    const repeated = sent === key;
    sent = key;
    const bits = [0, 0xff, key, ~key & 0xff].flatMap((byte) =>
      Array.from({ length: 8 }, (_, bit) => (byte >> bit) & 1),
    );
    const times = repeated ? [9000, 2250, 560] : [9000, 4500, ...bits.flatMap((bit) => [560, bit ? 1690 : 560]), 560];
    play(times, () => part.after(REPEAT - (part.now() - from), send));
  };
  part.onControl((_id, value) => {
    key = value;
    if (value === 0) sent = 0;
    else if (!sending) send();
  });
  return { state: () => ({ on: on(), receiving: key > 0 }) };
};
