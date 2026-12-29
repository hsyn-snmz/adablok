import { declarationsOf } from '../declarations';
import { P } from '../generator/writer';
import type { BlockDef, BlockState } from '../types';
import { anyValue, body, choices, num, question, symbols } from './args';

export interface IfState extends BlockState {
  /** Number of "else if" branches. */
  more: number;
  other: boolean;
}
export interface SwitchState extends BlockState {
  cases: number;
}
const range = (count: number) => Array.from({ length: count }, (_, index) => index);

const LOGIC: Record<string, number> = { '&&': P.and, '||': P.or };

export const logicBlocks: BlockDef[] = [
  {
    id: 'if',
    group: 'logic',
    basic: true,
    shape: 'command',
    defaultState: { more: 0, other: false } satisfies IfState,
    menu: [
      { state: { more: 0, other: false }, basic: true },
      { caption: 'nameElse', state: { more: 0, other: true }, basic: true },
      { caption: 'nameMore', state: { more: 1, other: true } },
    ],
    args: { 'IF#': question, 'DO#': body, ELSE: body },
    layout: (state) => {
      const { more, other } = state as IfState;
      return [
        { key: 'text', index: 0 },
        ...range(more).map((index) => ({ key: 'more', index: index + 1 })),
        ...(other ? [{ key: 'else' }] : []),
      ];
    },
    code: (g) => {
      for (let index = 0; g.block.getInput(`IF${index}`); index++) {
        g.line(`${index === 0 ? '' : '} else '}if (${g.value(`IF${index}`)}) {`);
        g.body(`DO${index}`);
      }
      if (g.block.getInput('ELSE')) {
        g.line('} else {');
        g.body('ELSE');
      }
      g.line('}');
    },
  },
  {
    id: 'switch',
    group: 'logic',
    shape: 'command',
    defaultState: { cases: 2 } satisfies SwitchState,
    args: { VALUE: num(0), 'CASE#': num(1), 'DO#': body, ELSE: body },
    layout: (state) => [
      { key: 'text' },
      ...range((state as SwitchState).cases).map((index) => ({ key: 'case', index })),
      { key: 'else' },
    ],
    code: (g) => {
      g.line(`switch (${g.value('VALUE')}) {`);
      const branch = (head: string, name: string) => {
        // A variable created in a case needs its own braces in C++.
        const inside = g.child(name);
        let declares = false;
        for (let block = inside; block; block = block.getNextBlock()) declares ||= declarationsOf(block).length > 0;
        g.line(`  ${head}${declares ? ' {' : ''}`);
        const start = g.lines.length;
        g.body(name);
        for (const line of g.lines.slice(start)) line.text = `  ${line.text}`;
        g.line('    break;');
        if (declares) g.line('  }');
      };
      for (let index = 0; g.block.getInput(`CASE${index}`); index++)
        branch(`case ${g.value(`CASE${index}`)}:`, `DO${index}`);
      branch('default:', 'ELSE');
      g.line('}');
    },
  },
  {
    id: 'compare',
    group: 'logic',
    basic: true,
    shape: 'value',
    gives: 'Boolean',
    args: { A: anyValue(0), OP: symbols('==|=', '!=|≠', '<', '>', '<=|≤', '>=|≥'), B: anyValue(0) },
    code: (g) => {
      const operator = g.field('OP');
      const strength = operator === '==' || operator === '!=' ? P.equal : P.relation;
      return [`${g.value('A', P.shift)} ${operator} ${g.value('B', P.shift)}`, strength];
    },
  },
  {
    id: 'logic_op',
    group: 'logic',
    basic: true,
    shape: 'value',
    gives: 'Boolean',
    args: { A: question, OP: choices('logic', '&&', '||'), B: question },
    code: (g) => {
      const operator = g.field('OP');
      const strength = LOGIC[operator]!;
      // Parentheses around "and" inside "or" are not needed, but the compiler and people like them.
      const inner = operator === '||' ? P.bitOr : P.and;
      const side = (name: string) => {
        const same = g.child(name)?.type === 'logic_op' && g.child(name)!.getFieldValue('OP') === operator;
        return g.value(name, same ? strength : inner);
      };
      return [`${side('A')} ${operator} ${side('B')}`, strength];
    },
  },
  {
    id: 'not',
    group: 'logic',
    shape: 'value',
    gives: 'Boolean',
    args: { A: question },
    code: (g) => [`!${g.value('A', P.unary)}`, P.unary],
  },
  {
    id: 'bool',
    group: 'logic',
    shape: 'value',
    gives: 'Boolean',
    args: { VALUE: choices('bool', 'true', 'false') },
    code: (g) => [g.field('VALUE'), P.atom],
  },
  {
    id: 'ternary',
    group: 'logic',
    shape: 'value',
    gives: null,
    args: { IF: question, A: anyValue(1), B: anyValue(0) },
    code: (g) => [`${g.value('IF', P.or)} ? ${g.value('A', P.or)} : ${g.value('B', P.choose)}`, P.choose],
  },
];
