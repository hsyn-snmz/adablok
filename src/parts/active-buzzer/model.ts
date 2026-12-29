import { buzzerBody } from '../buzzer/body';
import type { BuildModel } from '../common/kit';

/** The white label tells an active buzzer apart from a passive one. */
export const model: BuildModel = (kit) => buzzerBody(kit, true);
