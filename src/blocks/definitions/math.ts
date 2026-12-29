import { P } from '../generator/writer';
import type { BlockDef } from '../types';
import { choices, num, symbols } from './args';

const STRENGTH: Record<string, number> = { '+': P.add, '-': P.add, '*': P.multiply, '/': P.multiply, '%': P.multiply };

export const mathBlocks: BlockDef[] = [
  {
    id: 'number',
    group: 'math',
    shape: 'value',
    gives: 'Number',
    args: { NUM: { kind: 'number', default: 0 } },
    code: (g) => {
      const value = Number(g.field('NUM'));
      return [String(value), value < 0 ? P.unary : P.atom];
    },
  },
  {
    id: 'arithmetic',
    group: 'math',
    basic: true,
    shape: 'value',
    gives: 'Number',
    args: { A: num(1), OP: symbols('+', '-|−', '*|×', '/|÷', '%'), B: num(1) },
    code: (g) => {
      const operator = g.field('OP');
      const strength = STRENGTH[operator]!;
      return [`${g.value('A', strength)} ${operator} ${g.value('B', strength - 1)}`, strength];
    },
  },
  {
    id: 'random',
    group: 'math',
    basic: true,
    shape: 'value',
    gives: 'Number',
    args: { FROM: num(1), TO: num(10) },
    code: (g) => {
      // The last number of `random` never comes, so one more is written.
      const last = g.literal('TO');
      return [`random(${g.value('FROM')}, ${last !== null ? last + 1 : `${g.value('TO', P.add)} + 1`})`, P.postfix];
    },
  },
  {
    id: 'random_seed',
    group: 'math',
    shape: 'command',
    args: { VALUE: num(1) },
    menu: [{}],
    code: (g) => g.line(`randomSeed(${g.value('VALUE')});`),
  },
  {
    id: 'map',
    group: 'math',
    basic: true,
    shape: 'value',
    gives: 'Number',
    args: { VALUE: num(512), A: num(0), B: num(1023), C: num(0), D: num(255) },
    code: (g) => [`map(${['VALUE', 'A', 'B', 'C', 'D'].map((name) => g.value(name)).join(', ')})`, P.postfix],
  },
  {
    id: 'constrain',
    group: 'math',
    basic: true,
    shape: 'value',
    gives: 'Number',
    args: { VALUE: num(300), A: num(0), B: num(255) },
    code: (g) => [`constrain(${['VALUE', 'A', 'B'].map((name) => g.value(name)).join(', ')})`, P.postfix],
  },
  {
    id: 'min_max',
    group: 'math',
    shape: 'value',
    gives: 'Number',
    args: { A: num(1), B: num(2), OP: choices('minMax', 'min', 'max') },
    code: (g) => [`${g.field('OP')}(${g.value('A')}, ${g.value('B')})`, P.postfix],
  },
  {
    id: 'math_one',
    group: 'math',
    shape: 'value',
    gives: 'Number',
    menu: [
      { fields: { OP: 'abs' } },
      { caption: 'nameRound', fields: { OP: 'round' } },
      { caption: 'nameTrig', fields: { OP: 'sin' } },
    ],
    args: {
      VALUE: num(1),
      OP: choices('math', 'abs', 'sq', 'sqrt', 'round', 'floor', 'ceil', 'sin', 'cos', 'tan', 'degrees', 'radians'),
    },
    code: (g) => [`${g.field('OP')}(${g.value('VALUE')})`, P.postfix],
  },
  {
    id: 'pow',
    group: 'math',
    shape: 'value',
    gives: 'Number',
    args: { A: num(2), B: num(3) },
    code: (g) => [`pow(${g.value('A')}, ${g.value('B')})`, P.postfix],
  },
];
