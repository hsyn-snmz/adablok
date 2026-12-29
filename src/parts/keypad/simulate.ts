import type { SimulatePart } from '@simulation/part-sim';
import { columnsOf, ROW_PINS, shapeOf } from './keys';

/** The foil under a key has some resistance. */
const CLOSED = 50;

/** Every key is a switch between its row and its column. The control of a key has the name of its sign. */
export const simulate: SimulatePart = (part) => {
  const columns = columnsOf(part.props);
  const contacts = new Map(
    shapeOf(part.props).keys.map(({ label, row, column }) => [
      label,
      part.resistor(ROW_PINS[row]!, columns[column]!, Infinity),
    ]),
  );
  const pressed = new Set<string>();
  part.onControl((label, value) => {
    const contact = contacts.get(label);
    if (!contact) return;
    contact.set(value > 0 ? CLOSED : Infinity);
    if (value > 0) pressed.add(label);
    else pressed.delete(label);
  });
  return { state: () => ({ pressed: [...pressed] }) };
};
