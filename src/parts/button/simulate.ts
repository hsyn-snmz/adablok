import type { SimulatePart } from '@simulation/part-sim';

const CLOSED = 0.05;

export const simulate: SimulatePart = (part) => {
  // A saved project never starts with a pressed button.
  const contact = part.resistor('a1', 'b1', Infinity);
  let pressed = false;
  part.onControl((_id, value) => {
    pressed = value > 0;
    contact.set(pressed ? CLOSED : Infinity);
  });
  return { state: () => ({ pressed }) };
};
