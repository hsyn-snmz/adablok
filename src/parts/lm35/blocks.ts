import { reading } from '@blocks/definitions/readings';
import type { BlockDef } from '@blocks/types';

export const blocks: BlockDef[] = [reading('lm35_read', 'lm35.out')];
