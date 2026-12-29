import type { serialization } from 'blockly/core';
import { argOf, definition } from './definitions';
import type { ArgDef, BlockState } from './types';

export type State = serialization.blocks.State;
type Part = string | number | State | State[];

const SHADOW_FIELD: Record<string, string> = {
  pin: 'PIN',
  number: 'NUM',
  text: 'TEXT',
  level: 'LEVEL',
  char: 'CHAR',
  note: 'NOTE',
};

/** Joins commands into one stack. */
export const stack = (blocks: State[]): State =>
  blocks.reduceRight<State | null>((next, block) => (next ? { ...block, next: { block: next } } : block), null)!;

/** Short way to write a block: texts and numbers go into the fields or the shadow blocks. */
export function block(type: string, parts: Record<string, Part> = {}, state?: BlockState): State {
  const def = definition(type);
  if (!def) throw new Error(`No block ${type}`);
  const fields: Record<string, unknown> = {};
  const inputs: Record<string, serialization.blocks.ConnectionState> = {};
  for (const [name, part] of Object.entries(parts)) {
    const arg: ArgDef | undefined = argOf(def, name);
    if (!arg) throw new Error(`${type} has no ${name}`);
    if (arg.kind === 'body') {
      if ((part as State[]).length > 0) inputs[name] = { block: stack(part as State[]) };
    } else if (arg.kind !== 'value') fields[name] = part;
    else if (typeof part === 'object') inputs[name] = { block: part as State };
    else {
      const shadow =
        typeof part === 'number' ? 'number' : arg.shadow?.type === 'number' ? 'text' : (arg.shadow?.type ?? 'text');
      const extra = arg.shadow?.extraState;
      inputs[name] = {
        shadow: { type: shadow, fields: { [SHADOW_FIELD[shadow]!]: part }, ...(extra ? { extraState: extra } : {}) },
      };
    }
  }
  return { type, fields, inputs, ...(state ? { extraState: state } : {}) };
}

export interface Sections {
  globals?: State[];
  setup?: State[];
  loop?: State[];
  functions?: State[];
}
/** The app saves an id with every block; without them each reading would give other ones. */
function withIds(blocks: State[]): State[] {
  let count = 0;
  const name = (state: State): State => {
    const id = state.id ?? `block${++count}`;
    const inputs = Object.entries(state.inputs ?? {}).map(([key, { block, shadow }]) => [
      key,
      { ...(shadow ? { shadow: name(shadow) } : {}), ...(block ? { block: name(block) } : {}) },
    ]);
    const next = state.next?.block ? { next: { block: name(state.next.block) } } : {};
    return { ...state, id, inputs: Object.fromEntries(inputs) as State['inputs'], ...next } as State;
  };
  return blocks.map(name);
}
/** Saved blocks of a whole program. */
export function program({ globals = [], setup = [], loop = [], functions = [] }: Sections): Record<string, unknown> {
  const section = (type: string, blocks: State[]) => ({
    ...block(type, { DO: blocks }),
    id: type,
  });
  const blocks = [section('globals', globals), section('setup', setup), section('loop', loop), ...functions];
  return { blocks: { languageVersion: 0, blocks: withIds(blocks) } };
}
export const get = (name: string): State => block('var_get', { NAME: name });
