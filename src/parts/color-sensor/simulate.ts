import type { SimulatePart } from '@simulation/part-sim';
import { follow, supply } from '../common/power';
import { CARDS } from './cards';

/** The chip TCS34725: registers behind an I2C address. */
const ADDRESS = 0x29;
const COMMAND = 0x80;
const ENABLE = 0x00;
const TIME = 0x01;
const CONTROL = 0x0f;
const ID = 0x12;
const DATA = 0x14;
const GAINS = [1, 4, 16, 60];
/** Counts in 2.4 ms from a white surface without extra gain; the light on the module shines on the card. */
const BRIGHT = 60;

export const simulate: SimulatePart = (part) => {
  const on = supply(part, 500);
  const registers = new Uint8Array(32);
  registers[TIME] = 0xff;
  registers[ID] = 0x44;
  let card = 0;
  let pointer = 0;
  let first = true;

  const measure = (): number[] => {
    // Without power for the measuring part all numbers stay 0.
    if ((registers[ENABLE]! & 3) !== 3) return [0, 0, 0, 0];
    const rounds = 256 - registers[TIME]!;
    const scale = BRIGHT * rounds * GAINS[registers[CONTROL]! & 3]!;
    const colors = CARDS[card]!.light.map((share) => share * scale);
    const clear = colors.reduce((sum, value) => sum + value, 0);
    return [clear, ...colors].map((value) => Math.min(1024 * rounds, 65535, Math.round(value)));
  };
  part.i2c(ADDRESS, {
    present: on,
    start: () => (first = true),
    write: (byte) => {
      if (first) {
        first = false;
        if (byte & COMMAND) pointer = byte & 0x1f;
      } else registers[pointer++ & 0x1f] = byte;
    },
    read: () => {
      const place = pointer++ & 0x1f;
      if (place < DATA || place >= DATA + 8) return registers[place]!;
      const value = measure()[(place - DATA) >> 1]!;
      return (place - DATA) & 1 ? value >> 8 : value & 0xff;
    },
  });
  follow(part, (_id, value) => (card = Math.min(CARDS.length - 1, Math.max(0, Math.round(value)))), 'card');
  return { state: () => ({ card, on: on() }) };
};
