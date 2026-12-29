import type { PartContext } from '@simulation/part-sim';
import { restAtGround, supply } from './power';

/** A module that gives a voltage between GND and its supply. `share` is that part, from 0 to 1. */
export function analogOut(part: PartContext, pin: string, share: () => number): { update(): void; on: () => boolean } {
  const on = supply(part);
  const output = part.driver(pin);
  restAtGround(part, pin);
  const update = () => output.set(on() ? share() * part.volts('vcc', 'gnd') : null, 1000);
  part.onSettle(update);
  return { update, on };
}
