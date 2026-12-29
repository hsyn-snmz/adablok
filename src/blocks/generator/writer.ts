import type { Block } from 'blockly/core';
import { declaredType, isStringType, namesFor, type DeclaredKind } from '../declarations';
import { argOf, definition } from '../definitions';
import type { Program } from './program';

/** Binding strength of C++ operators: a smaller number binds tighter. */
export const P = {
  atom: 0,
  postfix: 2,
  unary: 3,
  multiply: 5,
  add: 6,
  shift: 7,
  relation: 9,
  equal: 10,
  bitAnd: 11,
  bitXor: 12,
  bitOr: 13,
  and: 14,
  or: 15,
  choose: 16,
  none: 99,
} as const;

export type Expression = [code: string, strength: number];

export interface CodeLine {
  text: string;
  /** Block that wrote the line. */
  block: string | null;
  /** Written by the app, not by a block of the user. */
  auto?: boolean;
}

export type ProblemKind = 'pin' | 'question' | 'value' | 'name' | 'place' | 'wires' | 'pinConflict' | 'pinComputed';
export interface CodeProblem {
  kind: ProblemKind;
  block: string;
  /** Pin or name the message talks about. */
  detail?: string;
}

const ANY_NAME: DeclaredKind[] = ['variable', 'array', 'table', 'define', 'function'];
const INDENT = '  ';

/** What a block definition uses to write its C++. */
export class StatementWriter {
  readonly lines: CodeLine[] = [];

  constructor(
    readonly block: Block,
    readonly program: Program,
    private readonly write: (block: Block) => CodeLine[],
    private readonly express: (block: Block) => Expression,
  ) {}

  line(text: string): void {
    this.lines.push({ text, block: this.block.id });
  }

  /** Lines of the blocks inside an opening, one step further in. */
  body(name: string): void {
    const first = this.block.getInputTargetBlock(name);
    if (first) this.lines.push(...this.write(first).map((line) => ({ ...line, text: INDENT + line.text })));
  }

  field(name: string): string {
    return String(this.block.getFieldValue(name) ?? '');
  }

  child(name: string): Block | null {
    return this.block.getInputTargetBlock(name);
  }

  /** C++ of a value, in parentheses only when it would be read differently without them. */
  value(name: string, weakest: number = P.none): string {
    const child = this.child(name);
    if (!child) {
      const check = this.block.getInput(name)?.connection?.getCheck();
      this.problem(check?.[0] === 'Boolean' ? 'question' : 'value');
      return '?';
    }
    const [code, strength] = this.express(child);
    return strength > weakest ? `(${code})` : code;
  }

  /** The number when the value is written as a number, otherwise null. */
  literal(name: string): number | null {
    const child = this.child(name);
    if (child?.type !== 'number') return null;
    return Number(child.getFieldValue('NUM'));
  }

  /** The value as an Arduino `String`, so its functions can be called on it. */
  string(name: string): string {
    const child = this.child(name);
    if (!child) return this.value(name);
    const [code, strength] = this.express(child);
    if (isStringObject(child)) return strength > P.postfix ? `(${code})` : code;
    return `String(${code})`;
  }

  /** The pin and a note of what the program does with it. */
  pin(name: string, use: PinAction): string {
    const child = this.child(name);
    if (child?.type !== 'pin') {
      const code = this.value(name);
      this.program.useComputedPin(code, use, this.block.id);
      return code;
    }
    const pin = String(child.getFieldValue('PIN') ?? '');
    if (pin === '') {
      this.problem('pin');
      return '?';
    }
    this.program.usePin(pin, use, this.block.id);
    if (use === 'analog' && this.block.getParent()?.type === 'random_seed') this.program.useNoise(pin, this.block.id);
    return pin;
  }

  /** Name chosen from a list. */
  name(field: string): string {
    const name = this.field(field);
    if (name === '') {
      this.problem('name');
      return '?';
    }
    const arg = argOf(definition(this.block.type)!, field);
    const isUse = arg?.kind === 'useName' || arg?.kind === 'label';
    if (isUse && !namesFor(this.block, ANY_NAME).some((item) => item.name === name)) this.problem('name', name);
    return name;
  }

  problem(kind: ProblemKind, detail?: string): void {
    this.program.problems.push({ kind, block: this.block.id, ...(detail ? { detail } : {}) });
  }
}

/** `mode` stands for an own `pinMode`; `pwm`, `sound` and `analog` need no preparation. */
export type PinAction = 'write' | 'pwm' | 'read' | 'analog' | 'sound' | 'other';

function isStringObject(block: Block): boolean {
  if (['join', 'substring', 'serial_read_until', 'bluetooth_text', 'keypad_text'].includes(block.type)) return true;
  if (block.type === 'serial_read') return block.getFieldValue('WHAT') === 'readString';
  if (['var_get', 'array_get', 'call_value'].includes(block.type))
    return isStringType(declaredType(block, String(block.getFieldValue('NAME') ?? '')));
  return false;
}

/** Text as it is written between quotes in C++. */
export const quote = (text: string, mark = '"'): string =>
  mark +
  text
    .replaceAll('\\', '\\\\')
    .replaceAll(mark, `\\${mark}`)
    .replaceAll('\n', '\\n')
    .replaceAll('\r', '')
    .replaceAll('\t', '\\t') +
  mark;
