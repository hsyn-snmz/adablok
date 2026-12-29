import { reading } from '@blocks/definitions/readings';
import type { BlockDef } from '@blocks/types';

export const blocks: BlockDef[] = [reading('soil_read', 'soil.ao')];
