import type { SimulatePart } from '@simulation/part-sim';
import { supply } from '../common/power';

/** The chip reads its two wires as the library moves them; nothing here knows the library. */
export const simulate: SimulatePart = (part) => {
  const on = supply(part, 500);
  part.resistor('clk', 'vcc', 10_000);
  part.resistor('dio', 'vcc', 10_000);
  const dio = part.driver('dio');
  const memory = [0, 0, 0, 0];
  let level = 0;
  let listening = false;
  let answering = false;
  let bits = 0;
  let count = 0;
  let bytes: number[] = [];

  const run = () => {
    const [first = 0, ...data] = bytes;
    if ((first & 0xc0) === 0xc0)
      data.forEach((byte, index) => {
        const place = (first & 0x0f) + index;
        if (place < memory.length) memory[place] = byte;
      });
    else if ((first & 0xc0) === 0x80) level = first & 8 ? ((first & 7) + 1) / 8 : 0;
  };
  part.onChange('dio', (high) => {
    if (answering || !part.high('clk')) return;
    if (high && listening) run();
    listening = !high && on();
    count = bits = 0;
    bytes = [];
  });
  part.onChange('clk', (high) => {
    if (!listening) return;
    if (high) {
      if (count < 8 && part.high('dio')) bits |= 1 << count;
      count++;
    } else if (count === 8) {
      bytes.push(bits);
      answering = true;
      dio.set(0);
    } else if (count > 8) {
      count = bits = 0;
      dio.set(null);
      answering = false;
    }
  });
  return { state: () => (on() ? { segments: [...memory], level } : { segments: [0, 0, 0, 0], level: 0 }) };
};
