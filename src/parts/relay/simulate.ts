import type { SimulatePart } from '@simulation/part-sim';
import { supply } from '../common/power';

export const simulate: SimulatePart = (part) => {
  const powered = supply(part, 500);
  const active = part.props['active'] !== 'LOW';
  const closed = part.resistor('com', 'nc', 0.05);
  const open = part.resistor('com', 'no', Infinity);
  let on = false;
  let clicks = 0;
  part.onSettle(() => {
    const now = powered() && part.connected('in') && part.volts('in', 'gnd') > 2.5 === active;
    if (now === on) return;
    on = now;
    clicks++;
    closed.set(on ? Infinity : 0.05);
    open.set(on ? 0.05 : Infinity);
  });
  return { state: () => ({ on, clicks, powered: powered() }) };
};
