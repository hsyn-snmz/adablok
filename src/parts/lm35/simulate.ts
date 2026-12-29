import type { SimulatePart } from '@simulation/part-sim';
import { follow, restAtGround, supply } from '../common/power';

const VOLTS_PER_DEGREE = 0.01;

export const simulate: SimulatePart = (part) => {
  const on = supply(part, 50_000);
  const output = part.driver('out');
  restAtGround(part, 'out');
  let temperature = 0;
  const update = () => output.set(on() ? temperature * VOLTS_PER_DEGREE : null, 1);
  part.onSettle(update);
  follow(
    part,
    (_id, value) => {
      temperature = value;
      update();
    },
    'temperature',
  );
  return { state: () => ({ temperature, on: on() }) };
};
