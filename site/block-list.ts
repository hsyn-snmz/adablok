import type { BlockDef, GroupId } from '@blocks/types';
import { waits } from '@parts/waiting';
import { LESSON_GROUPS, lessonBlocks, partLessons } from '@renderer/library/lessons';

export interface BlockSection {
  /** Key of the heading in the texts of the app. */
  title: string | null;
  blocks: BlockDef[];
}
/** The blocks of a group as the library of the app orders them; parts that still wait are left out. */
export function sectionsOf(group: GroupId): BlockSection[] {
  if (group === 'parts')
    return partLessons()
      .filter(([part]) => !waits(part))
      .map(([part, blocks]) => ({ title: `parts.${part}.name`, blocks }));
  const { basic, more } = lessonBlocks(group);
  const both = basic.length > 0 && more.length > 0;
  return [
    { title: both ? 'library.lessons.basic' : null, blocks: basic },
    { title: both ? 'library.lessons.more' : null, blocks: more },
  ].filter(({ blocks }) => blocks.length > 0);
}
export const BLOCK_LIST = LESSON_GROUPS.map((group) => {
  const sections = sectionsOf(group);
  return { group, sections, count: sections.reduce((sum, { blocks }) => sum + blocks.length, 0) };
});
export const BLOCK_COUNT = BLOCK_LIST.reduce((sum, { count }) => sum + count, 0);
