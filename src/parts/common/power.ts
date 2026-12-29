import type { PartContext } from '@simulation/part-sim';

/** Lets a module take current from its supply pins. The answer says whether it has enough to work. */
export function supply(part: PartContext, ohms = 1000, plus = 'vcc', minus = 'gnd'): () => boolean {
  part.resistor(plus, minus, ohms);
  return () => part.connected(minus) && part.volts(plus, minus) > 3;
}

/** Without power an output rests near GND instead of picking up noise. */
export const restAtGround = (part: PartContext, pin: string): void => void part.resistor(pin, 'gnd', 100_000);

/** The number of a slider, or its start value in older projects. */
export function follow(part: PartContext, change: (id: string, value: number) => void, ...ids: string[]): void {
  for (const id of ids) change(id, part.control(id));
  part.onControl(change);
}
