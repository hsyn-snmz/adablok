import type { Circuit } from '@shared/project-schema';

/**
 * Parts that nobody has tried on a real board yet. They work and stay in projects that have them, but the lists of
 * parts, blocks, examples and library pages leave them out. Take a part out of this set to show it everywhere again.
 */
const WAITING: ReadonlySet<string> = new Set(['ir-receiver']);

export const waits = (type: string): boolean => WAITING.has(type);
export const hasWaitingPart = ({ parts }: Pick<Circuit, 'parts'>): boolean => parts.some((part) => waits(part.type));
