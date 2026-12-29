import type { SimulatePart } from '@simulation/part-sim';
import { restAtGround, supply } from '../common/power';

/** Microseconds of one bit at 9600 baud. */
const BIT = 1_000_000 / 9600;
/** The phone shows this many of the last letters. */
const SHOWN = 600;

/** Passes on what the phone sends and shows the phone what the program writes. The phone is always near. */
export const simulate: SimulatePart = (part) => {
  const on = supply(part, 160);
  const txd = part.driver('txd');
  restAtGround(part, 'txd');
  let level = true;
  const show = () => txd.set(on() ? (level ? 3.3 : 0) : null, 100);
  part.onSettle(show);

  const queue: number[] = [];
  let sending = false;
  const send = () => {
    const byte = queue.shift();
    sending = byte !== undefined;
    if (byte === undefined) return;
    // A start bit, the eight bits from the smallest to the largest and a stop bit.
    const frame = (byte << 1) | 0x200;
    const play = (bit: number) => {
      if (bit === 10) return send();
      level = ((frame >> bit) & 1) === 1;
      show();
      part.after(BIT, () => play(bit + 1));
    };
    play(0);
  };
  part.onMessage((bytes) => {
    // Without power there is no connection.
    if (!on()) return;
    queue.push(...bytes);
    if (!sending) send();
  });

  const decoder = new TextDecoder();
  let text = '';
  let receiving = false;
  part.onChange('rxd', (high) => {
    if (high || receiving || !on()) return;
    receiving = true;
    let byte = 0;
    const look = (bit: number) => {
      const one = part.high('rxd');
      if (bit < 8) {
        if (one) byte |= 1 << bit;
        part.after(BIT, () => look(bit + 1));
        return;
      }
      receiving = false;
      if (one) text = (text + decoder.decode(Uint8Array.of(byte), { stream: true }).replace('\r', '')).slice(-SHOWN);
    };
    part.after(1.5 * BIT, () => look(0));
  });
  return { state: () => ({ on: on(), text }) };
};
