import type { BuildModel } from '../common/kit';
import { buzzerBody } from './body';

export const model: BuildModel = (kit) => buzzerBody(kit, false);
