import { P, quote } from '../generator/writer';
import type { ArgDef, BlockDef } from '../types';
import { choices, num, words } from './args';

const variable: ArgDef = { kind: 'useName', of: 'text' };
const letter: ArgDef = { kind: 'value', accepts: 'number', shadow: { type: 'char', fields: { CHAR: 'a' } } };

export const textBlocks: BlockDef[] = [
  {
    id: 'text',
    group: 'text',
    shape: 'value',
    gives: 'Text',
    args: { TEXT: { kind: 'text', default: '' } },
    code: (g) => [quote(g.field('TEXT')), P.atom],
  },
  {
    id: 'char',
    group: 'text',
    shape: 'value',
    gives: 'Char',
    args: { CHAR: { kind: 'char', default: 'a' } },
    code: (g) => {
      const value = g.field('CHAR');
      // Two signs such as \n stand for one letter.
      return [/^\\[ntr0\\']$/.test(value) ? `'${value}'` : quote(value, "'"), P.atom];
    },
  },
  {
    id: 'join',
    group: 'text',
    shape: 'value',
    gives: 'Text',
    args: { A: words('a'), B: words('b') },
    code: (g) => [`${g.string('A')} + ${g.value('B', P.multiply)}`, P.add],
  },
  {
    id: 'text_length',
    group: 'text',
    shape: 'value',
    gives: 'Number',
    args: { A: words('') },
    code: (g) => [`${g.string('A')}.length()`, P.postfix],
  },
  {
    id: 'char_at',
    group: 'text',
    shape: 'value',
    gives: 'Char',
    args: { A: words(''), INDEX: num(0) },
    code: (g) => [`${g.string('A')}.charAt(${g.value('INDEX')})`, P.postfix],
  },
  {
    id: 'substring',
    group: 'text',
    shape: 'value',
    gives: 'Text',
    args: { A: words(''), FROM: num(0), TO: num(3) },
    code: (g) => [`${g.string('A')}.substring(${g.value('FROM')}, ${g.value('TO')})`, P.postfix],
  },
  {
    id: 'index_of',
    group: 'text',
    shape: 'value',
    gives: 'Number',
    args: { A: words(''), B: words('a') },
    code: (g) => [`${g.string('A')}.indexOf(${g.value('B')})`, P.postfix],
  },
  {
    id: 'text_replace',
    group: 'text',
    shape: 'command',
    args: { NAME: variable, A: words('a'), B: words('b') },
    code: (g) => g.line(`${g.name('NAME')}.replace(${g.value('A')}, ${g.value('B')});`),
  },
  {
    id: 'text_change',
    group: 'text',
    shape: 'command',
    args: { NAME: variable, OP: choices('textChange', 'trim', 'toUpperCase', 'toLowerCase') },
    code: (g) => g.line(`${g.name('NAME')}.${g.field('OP')}();`),
  },
  {
    id: 'text_test',
    group: 'text',
    shape: 'value',
    gives: 'Boolean',
    args: { A: words(''), B: words(''), OP: choices('textTest', 'equals', 'startsWith', 'endsWith') },
    code: (g) => [`${g.string('A')}.${g.field('OP')}(${g.value('B')})`, P.postfix],
  },
  {
    id: 'to_number',
    group: 'text',
    shape: 'value',
    gives: 'Number',
    args: { A: words('42'), OP: choices('toNumber', 'toInt', 'toFloat') },
    code: (g) => [`${g.string('A')}.${g.field('OP')}()`, P.postfix],
  },
  {
    id: 'char_test',
    group: 'text',
    shape: 'value',
    gives: 'Boolean',
    args: { A: letter, OP: choices('charTest', 'isAlpha', 'isDigit', 'isSpace') },
    code: (g) => [`${g.field('OP')}(${g.value('A')})`, P.postfix],
  },
];
