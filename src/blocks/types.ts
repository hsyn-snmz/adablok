import type { Expression, StatementWriter } from './generator/writer';

export type GroupId =
  | 'structure'
  | 'pins'
  | 'time'
  | 'sound'
  | 'melodies'
  | 'logic'
  | 'loops'
  | 'variables'
  | 'math'
  | 'arrays'
  | 'text'
  | 'functions'
  | 'serial'
  | 'advanced'
  | 'cpp'
  | 'parts';

/** Kinds of values. C++ converts some of them by itself; `ACCEPTS` says which. */
export type ValueKind = 'Number' | 'Boolean' | 'Text' | 'Char' | 'Level';

/** `null` takes everything, for example the value that is printed. */
export const ACCEPTS: Record<'number' | 'question' | 'text' | 'any', ValueKind[] | null> = {
  number: ['Number', 'Level', 'Char', 'Boolean'],
  // A number is not a question, but `if (digitalRead(2))` is common.
  question: ['Boolean', 'Level'],
  text: ['Text', 'Char', 'Number', 'Level', 'Boolean'],
  any: null,
};

export type PinUse = 'output' | 'input' | 'analog' | 'pwm' | 'interrupt' | 'any';

export interface OptionDef {
  value: string;
  /** Text that is the same in every language, for example `int` or `<`. */
  label?: string;
}

export type ShadowSpec = {
  type: string;
  fields?: Record<string, string | number>;
  extraState?: Record<string, unknown>;
};

export type ArgDef =
  /** `leg` is the pin of a part, such as `servo.signal`; the menu fills in the pin it is wired to. */
  | { kind: 'value'; accepts: keyof typeof ACCEPTS; shadow?: ShadowSpec; leg?: string }
  | { kind: 'body' }
  | { kind: 'option'; options: OptionDef[]; key?: string }
  | { kind: 'number'; default: number }
  /** `word`: key of a first text in the language of the user. */
  | { kind: 'text'; default: string; word?: string }
  | { kind: 'char'; default: string }
  | { kind: 'code'; default: string }
  | { kind: 'switch' }
  | { kind: 'pin' }
  | { kind: 'note' }
  /** Small picture of 5 × 8 dots for the LCD. */
  | { kind: 'dots' }
  /** Name that this block creates. */
  | { kind: 'newName'; default: string }
  /** Name that another block created. */
  | { kind: 'useName'; of: 'variable' | 'text' | 'array' | 'table' | 'function' }
  | { kind: 'type'; default: string }
  | { kind: 'label' };

/** State of blocks whose shape changes; it is saved with the block. */
export type BlockState = Record<string, unknown>;

export interface MenuEntry {
  /** Key under `blocks.<id>.` when the caption differs from the usual one. */
  caption?: string;
  fields?: Record<string, string | number>;
  state?: BlockState;
  /** Legs that differ from the ones of the block, by argument. */
  legs?: Record<string, string>;
  /** False when this form is only in the full list. */
  basic?: boolean;
}

/** Something the block looks up while its shape is built. */
export interface BlockLike {
  getFieldValue(name: string): unknown;
}

export interface BlockDef {
  id: string;
  group: GroupId;
  /** Name of the icon; without it the group's icon is used. */
  icon?: string;
  /** Shown in the Basic view. */
  basic?: boolean;
  /**
   * `section`: Setup, Loop and Global, one of each. `function`: stands alone.
   * `command`: a line inside a section. `global`: only at the very top. `both`: fits in both places.
   * `value`: goes into a field.
   */
  shape: 'section' | 'function' | 'command' | 'global' | 'both' | 'value';
  /** What a value block gives. A function when it depends on the fields. */
  gives?: ValueKind | null | ((block: import('blockly/core').Block) => ValueKind | null);
  args?: Record<string, ArgDef>;
  /** For blocks with a changing shape: keys of the texts, with `#` as the running number. */
  layout?: (state: BlockState) => { key: string; index?: number }[];
  defaultState?: BlockState;
  /** False for blocks that never appear in the menu; a list for several ready forms. */
  menu?: false | MenuEntry[];
  /** Blocks that end a stack: nothing can follow `return`. */
  last?: boolean;
  /** Writes the lines of a command or gives the C++ of a value. */
  code: (g: StatementWriter) => void | Expression;
}
