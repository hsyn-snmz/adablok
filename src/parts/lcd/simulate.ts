import type { SimulatePart } from '@simulation/part-sim';
import { supply } from '../common/power';

const ADDRESS = 0x27;
const LINE = 0x28;
const COLUMNS = 16;

/** The I2C board on the back (PCF8574) drives the four data lines of an HD44780. */
export const simulate: SimulatePart = (part) => {
  const on = supply(part, 250);
  const text = new Uint8Array(2 * LINE).fill(0x20);
  const shapes = new Uint8Array(64);
  let port = 0xff;
  let ready = false;
  let half: number | null = null;
  let address = 0;
  let shapeAddress: number | null = null;
  let step = 1;
  let shifting = false;
  let shift = 0;
  let display = false;
  let cursor = false;
  let blink = false;

  const move = (by: number) => (address = (address + by + 2 * LINE) % (2 * LINE));
  const command = (byte: number) => {
    if (byte & 0x80) {
      const place = byte & 0x7f;
      address = place >= 0x40 ? LINE + ((place - 0x40) % LINE) : place % LINE;
      shapeAddress = null;
    } else if (byte & 0x40) shapeAddress = byte & 0x3f;
    else if (byte & 0x20) ready = !(byte & 0x10);
    else if (byte & 0x10) {
      const by = byte & 4 ? 1 : -1;
      if (byte & 8) shift -= by;
      else move(by);
    } else if (byte & 8) {
      display = (byte & 4) > 0;
      cursor = (byte & 2) > 0;
      blink = (byte & 1) > 0;
    } else if (byte & 4) {
      step = byte & 2 ? 1 : -1;
      shifting = (byte & 1) > 0;
    } else if (byte & 3) {
      if (byte & 1) {
        text.fill(0x20);
        step = 1;
      }
      address = shift = 0;
      shapeAddress = null;
    }
  };
  const letter = (byte: number) => {
    if (shapeAddress !== null) {
      shapes[shapeAddress] = byte & 0x1f;
      shapeAddress = (shapeAddress + 1) & 0x3f;
      return;
    }
    text[address] = byte;
    move(step);
    if (shifting) shift += step;
  };
  part.i2c(ADDRESS, {
    present: on,
    write: (byte) => {
      const taken = (port & 4) > 0 && (byte & 4) === 0 && (port & 2) === 0;
      if (taken) {
        const nibble = port >> 4;
        // Until it is told to use four lines, every pulse is a whole command.
        if (!ready) command(nibble << 4);
        else if (half === null) half = nibble;
        else {
          const whole = (half << 4) | nibble;
          half = null;
          if (port & 1) letter(whole);
          else command(whole);
        }
      }
      port = byte;
    },
    // The transistor of the light pulls its line down. Nothing reads from the display itself.
    read: () => ((port & 6) === 6 ? port & 0x07 : port & ~8),
  });
  return {
    state: () => {
      if (!on()) return { on: false, light: false, rows: [], shapes: [] };
      const row = (line: number) =>
        Array.from(
          { length: COLUMNS },
          (_, column) => text[line * LINE + ((((column + shift) % LINE) + LINE) % LINE)]!,
        );
      const place = address % LINE;
      return {
        on: true,
        light: (port & 8) > 0,
        // Before the first command a real display shows a row of blocks.
        rows: ready ? (display ? [row(0), row(1)] : []) : [Array<number>(COLUMNS).fill(0xff)],
        shapes: [...shapes],
        cursor: display && (cursor || blink) ? { row: address < LINE ? 0 : 1, column: place - shift, blink } : null,
      };
    },
  };
};
