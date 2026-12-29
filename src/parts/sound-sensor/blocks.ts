import { reading, sensing } from '@blocks/definitions/readings';
import type { BlockDef } from '@blocks/types';

export const blocks: BlockDef[] = [sensing('sound_heard', 'sound-sensor.do'), reading('sound_read', 'sound-sensor.ao')];
