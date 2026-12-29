/** How the blocks are drawn: coloured blocks, or every block as a small circuit board. */
export type BlockLook = 'colour' | 'board';

let current: BlockLook = 'colour';
export const blockLook = (): BlockLook => current;
/** Counts for every program that is shown from now on. */
export function setBlockLook(look: BlockLook): void {
  current = look;
}
