import { sensing } from '@blocks/definitions/readings';
import type { BlockDef } from '@blocks/types';

export const blocks: BlockDef[] = [sensing('line_seen', 'line-sensor.out')];
