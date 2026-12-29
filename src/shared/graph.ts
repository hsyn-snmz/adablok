/** Reads numbers out of the lines a program writes and keeps the last seconds of them for the graph. */

export interface Reading {
  /** Null when the program gave only a number. */
  name: string | null;
  value: number;
}

const LONGEST_NAME = 24;
const NUMBER = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i;

/**
 * The same forms as the plotter of the Arduino IDE: numbers separated by commas, tabs or spaces, each with a name
 * before a colon if wanted. Lines with other words are no readings.
 */
export function readLine(line: string): Reading[] {
  const text = line.trim().replace(/\s*:\s*/g, ':');
  if (text === '') return [];
  const pieces = (/[,\t]/.test(text) ? text.split(/[,\t]/) : splitWords(text)).map((piece) => piece.trim());
  const readings: Reading[] = [];
  for (const piece of pieces) {
    if (piece === '') continue;
    const at = piece.lastIndexOf(':');
    const value = piece.slice(at + 1);
    if (/^(?:nan|inf|ovf|-inf|-ovf)$/i.test(value)) continue;
    if (!NUMBER.test(value)) return [];
    readings.push({ name: at > 0 ? piece.slice(0, at).slice(0, LONGEST_NAME) : null, value: Number(value) });
  }
  return readings;
}
/** A name may have several words: `left eye:12 right eye:7`. */
const splitWords = (text: string): string[] =>
  text.includes(':') ? text.split(/(?<=:[^\s:]+)\s+/) : text.split(/\s+/);

/** Values that came close together; a line is drawn through all of them. */
export interface Point {
  time: number;
  low: number;
  high: number;
  last: number;
}
export interface Series {
  /** `=name` for a name of the program, `#1` for the first number without one, `$name` for a variable. */
  key: string;
  points: Point[];
}

/** Length of the picture in milliseconds. */
export const GRAPH_TIME = 30_000;
const STEP = 40;
const MOST_SERIES = 12;
const LONGEST_LINE = 400;

export class GraphLog {
  readonly series = new Map<string, Series>();
  /** Time of the right edge. */
  now = 0;
  private rest = '';

  /** Text can end in the middle of a line; the rest waits for the next piece. */
  write(text: string, time: number): void {
    this.move(time);
    const lines = (this.rest + text).split(/\r?\n/);
    this.rest = lines.pop()!.slice(-LONGEST_LINE);
    for (const line of lines) {
      let number = 0;
      for (const { name, value } of readLine(line)) this.add(name === null ? `#${++number}` : `=${name}`, value, time);
    }
  }

  add(key: string, value: number, time: number): void {
    if (!Number.isFinite(value)) return;
    let series = this.series.get(key);
    if (!series) {
      if (this.series.size >= MOST_SERIES) return;
      this.series.set(key, (series = { key, points: [] }));
    }
    const point = series.points.at(-1);
    if (point && time - point.time < STEP) {
      point.low = Math.min(point.low, value);
      point.high = Math.max(point.high, value);
      point.last = value;
    } else series.points.push({ time, low: value, high: value, last: value });
  }

  /** Moves the right edge and forgets what has left the picture. */
  move(time: number): void {
    this.now = Math.max(this.now, time);
    for (const { points } of this.series.values()) {
      // One point beyond the edge stays, so the line comes in from outside.
      let old = 0;
      while (old + 1 < points.length && points[old + 1]!.time < this.now - GRAPH_TIME) old++;
      if (old > 0) points.splice(0, old);
    }
  }

  clear(): void {
    this.series.clear();
    this.now = 0;
    this.rest = '';
  }
  /** A picture that does not change any more. */
  copy(): { now: number; series: Series[] } {
    return {
      now: this.now,
      series: [...this.series.values()].map(({ key, points }) => ({ key, points: points.map((p) => ({ ...p })) })),
    };
  }
}

/** Round numbers around the values: the lines of the scale from bottom to top. */
export function scaleOf(low: number, high: number, lines = 4): number[] {
  if (!(low <= high)) return [0, 1];
  if (low === high) {
    const room = Math.abs(low) > 0 ? Math.abs(low) * 0.1 : 1;
    [low, high] = [low - room, high + room];
  }
  const rough = (high - low) / lines;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((size) => size * power).find((size) => size >= rough * 0.999)!;
  const first = Math.floor(low / step + 1e-9);
  const last = Math.ceil(high / step - 1e-9);
  return Array.from({ length: last - first + 1 }, (_, index) => Number(((first + index) * step).toPrecision(12)));
}

/** The value a line has at a time: the last one that came before it. */
export function valueAt({ points }: Series, time: number): number | null {
  let found: number | null = null;
  for (const point of points) {
    if (point.time > time) break;
    found = point.last;
  }
  return found;
}
