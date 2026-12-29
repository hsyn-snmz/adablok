import type { PartContext } from '@simulation/part-sim';
import { restAtGround, supply } from './power';

/** A module whose output says yes or no. The setting `active` is the level for yes. */
export function digitalOut(part: PartContext, pin: string, yes: () => boolean): { update(): void; on: () => boolean } {
  const on = supply(part);
  const output = part.driver(pin);
  restAtGround(part, pin);
  const active = part.props['active'] !== 'LOW';
  const update = () => output.set(on() ? (yes() === active ? 5 : 0) : null);
  part.onSettle(update);
  return { update, on };
}
