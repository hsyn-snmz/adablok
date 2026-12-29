import type { ArgDef, BlockDef, BlockState } from '../types';
import { advancedBlocks } from './advanced';
import { arrayBlocks } from './arrays';
import { cppBlocks } from './cpp';
import { functionBlocks } from './functions';
import { logicBlocks } from './logic';
import { loopBlocks } from './loops';
import { mathBlocks } from './math';
import { melodyBlocks } from './melodies';
import { pinBlocks } from './pins';
import { serialBlocks } from './serial';
import { soundBlocks } from './sound';
import { structureBlocks } from './structure';
import { textBlocks } from './text';
import { timeBlocks } from './time';
import { variableBlocks } from './variables';

const partFiles = import.meta.glob<{ blocks: BlockDef[] }>('../../parts/*/blocks.ts', { eager: true });

/** Blocks of each part, by the folder of the part. */
export const PART_BLOCKS: ReadonlyMap<string, BlockDef[]> = new Map(
  Object.entries(partFiles).map(([path, file]) => [path.split('/').at(-2)!, file.blocks]),
);

/** Every block, in the order of the menu. */
export const DEFINITIONS: readonly BlockDef[] = [
  ...structureBlocks,
  ...pinBlocks,
  ...timeBlocks,
  ...soundBlocks,
  ...melodyBlocks,
  ...logicBlocks,
  ...loopBlocks,
  ...variableBlocks,
  ...mathBlocks,
  ...arrayBlocks,
  ...textBlocks,
  ...functionBlocks,
  ...serialBlocks,
  ...advancedBlocks,
  ...cppBlocks,
  ...[...PART_BLOCKS.values()].flat(),
];

const byId = new Map(DEFINITIONS.map((def) => [def.id, def]));
export const definition = (id: string): BlockDef | undefined => byId.get(id);

/** Argument of a block; `IF2` uses the entry `IF#`. */
export const argOf = (def: BlockDef, name: string): ArgDef | undefined =>
  def.args?.[name] ?? def.args?.[name.replace(/\d+$/, '#')];

/** The texts a block is made of, in order. Most blocks have only one. */
export const layoutOf = (def: BlockDef, state: BlockState): { key: string; index?: number }[] =>
  def.layout?.(state) ?? [{ key: 'text' }];
