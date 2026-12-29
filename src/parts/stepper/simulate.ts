import type { SimulatePart } from '@simulation/part-sim';
import { supply } from '../common/power';

const INPUTS = ['in1', 'in2', 'in3', 'in4'];
/** Each coil takes about 100 mA. */
const COIL = 50;
const TURN = 2048;
/** The library changes one input after the other; the rotor only feels the result. */
const SETTLED = 100;
/** Microseconds: when the steps come faster, the rotor cannot follow. A little under 18 turns in a minute. */
const SHORTEST = 1650;

export const simulate: SimulatePart = (part) => {
  const on = supply(part, 1000);
  for (const input of INPUTS) part.resistor(input, 'gnd', 10_000);
  const coils = INPUTS.map(() => part.resistor('vcc', 'gnd', Infinity));
  let lit = [false, false, false, false];
  /** Steps clockwise since the start; a step has two halves. */
  let steps = 0;
  let pulledAt = -Infinity;
  let waiting = false;

  /** Pulls the rotor towards the coils that are on. */
  const pull = () => {
    waiting = false;
    const pause = part.now() - pulledAt;
    pulledAt = part.now();
    if (!on()) return;
    const x = Number(lit[0]) - Number(lit[2]);
    const y = Number(lit[1]) - Number(lit[3]);
    if (x === 0 && y === 0) return;
    const place = (Math.atan2(y, x) * 2) / Math.PI;
    const away = ((((place - steps) % 4) + 6) % 4) - 2;
    // From the opposite side both ways are equally far, so it stays where it is.
    if (away === 0 || Math.abs(away) > 1.75) return;
    if (pause < SHORTEST * Math.min(1, Math.abs(away))) return;
    steps += away;
  };
  part.onSettle(() => {
    const next = INPUTS.map((input) => part.connected(input) && part.volts(input, 'gnd') > 3 && on());
    if (next.every((value, index) => value === lit[index])) return;
    lit = next;
    coils.forEach((coil, index) => coil.set(lit[index] ? COIL : Infinity));
    if (waiting) return;
    waiting = true;
    part.after(SETTLED, pull);
  });
  return { state: () => ({ angle: (steps * 360) / TURN, coils: lit.map(Number), on: on() }) };
};
