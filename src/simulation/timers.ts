import { AVRTimer, type AVRTimerConfig, type CPU } from 'avr8js';

/** Fields of the avr8js timer that its types keep private. */
interface TimerInside {
  count: (reschedule?: boolean, external?: boolean) => void;
  config: AVRTimerConfig;
  updateDivider: boolean;
  tcntUpdated: boolean;
  divider: number;
  lastCycle: number;
  tcnt: number;
  ocrA: number;
  ocrB: number;
  ocrC: number;
  countingUp: boolean;
  timerMode: number;
  TOP: number;
}

const PHASE_CORRECT = 1;
const PHASE_AND_FREQUENCY_CORRECT = 4;

/**
 * The avr8js timer wakes up at every single count. This one sleeps until something can happen:
 * the end of the range or a compare value. The result is the same, the simulation is faster.
 */
export function createTimer(cpu: CPU, config: AVRTimerConfig): void {
  const timer = new AVRTimer(cpu, config) as unknown as TimerInside;
  const original = timer.count;

  const sleep = () => {
    if (timer.divider === 0) return;
    cpu.addClockEvent(timer.count, timer.lastCycle + countsToNext(timer) * timer.divider - cpu.cycles);
  };
  timer.count = (reschedule = true, external = false) => {
    const restarted = timer.updateDivider;
    original(false, external);
    // Only the clock itself asks for the next event. After a new speed avr8js has already added one.
    if (reschedule && !restarted) sleep();
  };

  // A new value counts from now on, and it can move the next event.
  for (const register of [config.TCNT, config.OCRA, config.OCRB, config.OCRC, config.TCCRA, config.TCCRB, config.ICR]) {
    const write = register ? cpu.writeHooks[register] : undefined;
    if (!write) continue;
    cpu.writeHooks[register] = (value, old, address, mask) => {
      if (timer.divider && !timer.updateDivider) timer.count(false);
      const handled = write(value, old, address, mask);
      // A new speed or count is taken over in the next cycle; that event has to stay.
      if (!timer.updateDivider && !timer.tcntUpdated && cpu.clearClockEvent(timer.count)) sleep();
      return handled;
    };
  }
}

function countsToNext({ tcnt, TOP, ocrA, ocrB, ocrC, countingUp, timerMode }: TimerInside): number {
  const phase = timerMode === PHASE_CORRECT || timerMode === PHASE_AND_FREQUENCY_CORRECT;
  const up = !phase || countingUp;
  let next = up ? TOP + (phase ? 0 : 1) - tcnt : tcnt;
  for (const compare of [ocrA, ocrB, ocrC]) {
    const distance = up ? compare - tcnt : tcnt - compare;
    if (distance > 0 && distance < next) next = distance;
  }
  // avr8js sees an overflow only when the count gets smaller, so never sleep for a whole round.
  return Math.max(1, Math.min(next, TOP));
}
