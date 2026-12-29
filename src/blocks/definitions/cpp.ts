import { P, type StatementWriter } from '../generator/writer';
import type { BlockDef } from '../types';

const write = (g: StatementWriter) => {
  for (const line of g.field('CODE').split('\n')) g.line(line.trimEnd());
};

/** For everything that has no block of its own. */
export const cppBlocks: BlockDef[] = [
  {
    id: 'cpp_line',
    group: 'cpp',
    shape: 'command',
    args: { CODE: { kind: 'code', default: 'digitalWrite(13, HIGH);' } },
    code: write,
  },
  {
    id: 'cpp_value',
    group: 'cpp',
    shape: 'value',
    gives: null,
    args: { CODE: { kind: 'code', default: 'analogRead(A0) / 4' } },
    // The text can hold any operator, so it always gets parentheses next to others.
    code: (g) => {
      const code = g.field('CODE').trim();
      if (code === '') g.problem('value');
      return [code || '?', /^[\w.]+(\([^()]*\))?$/.test(code) ? P.postfix : P.choose];
    },
  },
  {
    id: 'cpp_global',
    group: 'cpp',
    shape: 'global',
    args: { CODE: { kind: 'code', default: 'float ratio = 0.5;' } },
    code: write,
  },
];
