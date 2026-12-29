const SERIAL_LINES = 1000;
const LONGEST_SERIAL = 200_000;

/** The end of a long text, so the panel stays quick. */
export function lastLines(text: string): string {
  const short = text.slice(-LONGEST_SERIAL);
  const lines = short.split('\n');
  return lines.length > SERIAL_LINES + 1 ? lines.slice(-SERIAL_LINES - 1).join('\n') : short;
}
