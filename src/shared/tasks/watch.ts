import { num } from '@parts/art-types';
import type { Moment, Watcher } from './types';

const LIT = 0.15;
export const isLit = (moment: Moment, led: string): boolean => num(moment.state(led)['brightness']) > LIT;

/** A stretch of time in which the user changed nothing. */
interface Phase<T> {
  key: string | number | boolean;
  /** What the program showed after it had time to react; it never changed again. */
  shown: T;
}

/**
 * Collects how the program answers to a button or a slider. `react` is the time it may need.
 * An answer that does not stay the same does not count.
 */
export function answers<T extends string | number | boolean>(
  react: number,
  look: (moment: Moment) => { key: Phase<T>['key'] | null; shown: T },
  /** The last answer to every position, the newest one at the end. */
  enough: (phases: Phase<T>[]) => boolean,
  same: (a: T, b: T) => boolean = (a, b) => a === b,
): Watcher {
  const HOLD = 100;
  let phases: Phase<T>[] = [];
  let key: Phase<T>['key'] | null = null;
  let from = 0;
  let shown: T | null = null;
  let steady = true;
  return (moment) => {
    const now = look(moment);
    if (now.key !== key) {
      key = now.key;
      from = moment.time;
      shown = null;
      steady = true;
      return false;
    }
    if (key === null || !steady || moment.time - from < react) return false;
    if (shown === null) shown = now.shown;
    else if (!same(now.shown, shown)) {
      // The program does something on its own, so earlier answers may have been luck as well.
      steady = false;
      phases = [];
      return false;
    }
    if (moment.time - from < react + HOLD) return false;
    phases = [...phases.filter((phase) => phase.key !== key), { key, shown }];
    return enough(phases);
  };
}

/** Any of the LEDs goes on and off at least twice. */
export function blinking(leds: string[]): Watcher {
  const SHORTEST = 40;
  const flips = new Map(leds.map((led) => [led, { lit: false, since: 0, count: 0 }]));
  return (moment) =>
    leds.some((led) => {
      const seen = flips.get(led)!;
      const lit = isLit(moment, led);
      if (lit === seen.lit) return false;
      seen.count = moment.time - seen.since >= SHORTEST || seen.count === 0 ? seen.count + 1 : 0;
      seen.lit = lit;
      seen.since = moment.time;
      return seen.count >= 4;
    });
}

/** The colours light up one after the other, each for its time, and then it starts again. */
export function sequence(leds: { id: string; color: string }[], order: { color: string; ms: number }[]): Watcher {
  const OVERLAP = 60;
  const TOLERANCE = 0.25;
  let done: { color: string; ms: number }[] = [];
  let current: { color: string; from: number; until: number } | null = null;
  let doubleSince: number | null = null;
  return (moment) => {
    const lit = [...new Set(leds.filter((led) => isLit(moment, led.id)).map((led) => led.color))];
    if (lit.length > 1) {
      doubleSince ??= moment.time;
      if (moment.time - doubleSince > OVERLAP) {
        done = [];
        current = null;
      }
      return false;
    }
    doubleSince = null;
    const color = lit[0];
    if (!color) return false;
    if (current?.color === color) {
      current.until = moment.time;
      return false;
    }
    if (current) done.push({ color: current.color, ms: current.until - current.from });
    current = { color, from: moment.time, until: moment.time };
    const last = done.slice(-order.length);
    const start = order.findIndex((step) => step.color === last[0]?.color);
    return (
      last.length === order.length &&
      color === last[0]!.color &&
      last.every(({ color: seen, ms }, index) => {
        const wanted = order[(start + index) % order.length]!;
        return seen === wanted.color && Math.abs(ms - wanted.ms) <= wanted.ms * TOLERANCE + OVERLAP;
      })
    );
  };
}

/** Three different notes at least twice, then a pause. */
export function melody(buzzers: string[]): Watcher {
  const PAUSE = 300;
  const NOTES = 3;
  let notes: number[] = [];
  let quietSince: number | null = null;
  let last = { note: 0, since: 0, counted: false };
  return (moment) => {
    const playing = buzzers.map((id) => moment.state(id)).find((state) => state['playing']);
    if (!playing) {
      quietSince ??= moment.time;
      last = { note: 0, since: moment.time, counted: false };
      if (moment.time - quietSince < PAUSE) return false;
      const different = notes.filter((note, index) => notes.findIndex((other) => near(other, note)) === index).length;
      const enough = different >= NOTES && notes.length >= 2 * different;
      if (!enough) notes = [];
      return enough;
    }
    quietSince = null;
    const note = num(playing['frequency']);
    if (!near(note, last.note)) last = { note, since: moment.time, counted: false };
    // While the note changes, a measurement mixes both of them.
    else if (!last.counted && moment.time - last.since >= 30) {
      last.counted = true;
      notes.push(note);
    }
    return false;
  };
}
const near = (a: number, b: number) => Math.abs(a - b) <= 0.025 * Math.max(a, b);

/** An RGB LED shows several colours, each long enough to see it. */
export function colors(leds: string[], wanted = 3): Watcher {
  const HOLD = 150;
  const seen = new Set<string>();
  let last = '';
  let since = 0;
  return (moment) => {
    const shown = leds
      .map((id) => {
        const state = moment.state(id);
        return ['red', 'green', 'blue'].map((color) => Math.round(num(state[color]) * 4)).join();
      })
      .join('|');
    if (shown !== last) {
      last = shown;
      since = moment.time;
    } else if (moment.time - since >= HOLD && /[1-9]/.test(shown)) seen.add(shown);
    return seen.size >= wanted;
  };
}

const numbersIn = (row: number[] | undefined): number[] =>
  (String.fromCharCode(...(row ?? [])).match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

/** Watches a value that is right only at times, and collects the ones that stayed right for a while. */
function held(right: (moment: Moment) => number | undefined, enough: (seen: Set<number>) => boolean): Watcher {
  const HOLD = 200;
  const seen = new Set<number>();
  let since = 0;
  let before: number | undefined;
  return (moment) => {
    const now = right(moment);
    if (now !== before) {
      before = now;
      since = moment.time;
      return false;
    }
    if (now !== undefined && moment.time - since >= HOLD) seen.add(now);
    return enough(seen);
  };
}

/** The display shows about the same number as the slider of the sensor, at two places far from each other. */
export function follows(sensors: string[], control: string, screens: string[]): Watcher {
  const NEAR = 4;
  const FAR = 40;
  return held(
    (moment) =>
      sensors
        .map((sensor) => moment.setting(sensor, control))
        .find((value) =>
          screens.some((screen) =>
            ((moment.state(screen)['rows'] ?? []) as number[][]).some((row) =>
              numbersIn(row).some((shown) => Math.abs(shown - value) <= NEAR),
            ),
          ),
        ),
    (seen) => Math.max(...seen) - Math.min(...seen) >= FAR,
  );
}

/** The display shows the temperature in one row and the humidity in the other, also after a change. */
export function climate(sensors: string[], screens: string[]): Watcher {
  const shows = (row: number[] | undefined, value: number) => numbersIn(row).includes(value);
  return held(
    (moment) =>
      sensors.flatMap((sensor) => {
        const temperature = moment.setting(sensor, 'temperature');
        const humidity = moment.setting(sensor, 'humidity');
        const fits = screens.some((screen) => {
          const [first, second] = (moment.state(screen)['rows'] ?? []) as number[][];
          return (
            (shows(first, temperature) && shows(second, humidity)) ||
            (shows(second, temperature) && shows(first, humidity))
          );
        });
        return fits ? [temperature] : [];
      })[0],
    (seen) => seen.size >= 2,
  );
}
