import { CLOCK } from './engine';

/** Longest time that is caught up. More would make the program race after a pause. */
const LONGEST_DEBT = 0.05 * CLOCK;
const CHUNK = CLOCK / 1000;
/** Real milliseconds of work before messages get their turn. */
const WORK_TIME = 12;
const WINDOW = 1000;
const SLOW_BELOW = 0.85;

/** Keeps the simulated chip at the speed of a real one. A slow computer makes it slower, never jumpy. */
export class Pacer {
  private debt = 0;
  private last: number;
  private windowStart: number;
  private done = 0;
  private slowWindows = 0;

  constructor(private readonly now: () => number = () => performance.now()) {
    this.last = this.windowStart = now();
  }

  /** Forgets the time that has passed, for example after a stop between two blocks. */
  restart(): void {
    this.last = this.windowStart = this.now();
    this.debt = this.done = 0;
  }

  /** Runs what is due. `run` returns false when it wants to stop early. */
  tick(run: (cycles: number) => boolean): void {
    const start = this.now();
    this.debt = Math.min(LONGEST_DEBT, this.debt + ((start - this.last) / 1000) * CLOCK);
    this.last = start;
    while (this.debt > 0) {
      const cycles = Math.min(CHUNK, this.debt);
      this.debt -= cycles;
      this.done += cycles;
      if (!run(cycles) || this.now() - start > WORK_TIME) break;
    }
    if (start - this.windowStart >= WINDOW) {
      const speed = this.done / (((start - this.windowStart) / 1000) * CLOCK);
      this.slowWindows = speed < SLOW_BELOW ? this.slowWindows + 1 : 0;
      this.windowStart = start;
      this.done = 0;
    }
  }

  /** The computer could not keep up for a while. */
  get isSlow(): boolean {
    return this.slowWindows >= 2;
  }
}
