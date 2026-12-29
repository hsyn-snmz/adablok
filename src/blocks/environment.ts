import type { Block } from 'blockly/core';
import type { CircuitFacts } from '@shared/circuit/facts';

/** Everything the blocks need from the app: texts, the circuit and the windows they open. */
export interface BlockEnvironment {
  t: (key: string, params?: Record<string, unknown>) => string;
  language: string;
  facts: CircuitFacts | null;
  /** Address of a small picture of a part. */
  partPicture: (part: { id: string; type: string }) => string | null;
  editFunction: (block: Block) => void;
}

let current: BlockEnvironment = {
  t: (key) => key,
  language: 'en',
  facts: null,
  partPicture: () => null,
  editFunction: () => undefined,
};
export const environment = (): BlockEnvironment => current;
export const setEnvironment = (change: Partial<BlockEnvironment>): void => {
  current = { ...current, ...change };
};

/** Placeholder words in the default values of blocks, such as the text of "print". */
export const word = (key: string): string => current.t(key);
