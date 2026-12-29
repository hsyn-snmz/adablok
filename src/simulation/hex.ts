/** Reads a program in Intel HEX form into the memory of the chip, which has `size` bytes. */
export function parseHex(text: string, size = 0x8000): Uint16Array {
  const memory = new Uint8Array(size);
  /** Long programs move the place of the lines that follow. */
  let base = 0;
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith(':')) continue;
    const bytes = line
      .slice(1)
      .match(/../g)!
      .map((pair) => parseInt(pair, 16));
    const [count = 0, high = 0, low = 0, type] = bytes;
    if (type === 0) memory.set(bytes.slice(4, 4 + count), base + ((high << 8) | low));
    if (type === 2) base = ((bytes[4]! << 8) | bytes[5]!) << 4;
    if (type === 4) base = ((bytes[4]! << 8) | bytes[5]!) << 16;
    if (type === 1) break;
  }
  return new Uint16Array(memory.buffer);
}
