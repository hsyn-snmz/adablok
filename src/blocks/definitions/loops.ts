import { declaredType } from '../declarations';
import { P, type StatementWriter } from '../generator/writer';
import type { BlockDef } from '../types';
import { body, num, question, symbols } from './args';

/** A counter that can hold the wanted number: `int` ends at 32767. */
function counterType(g: StatementWriter): string {
  const child = g.child('TIMES');
  if ((g.literal('TIMES') ?? 0) > 32767) return 'long';
  const type = child?.type === 'var_get' ? declaredType(child, String(child.getFieldValue('NAME'))) : undefined;
  return type === 'long' || type === 'unsigned long' || type === 'unsigned int' ? type : 'int';
}

function insideLoop(g: StatementWriter, withSwitch: boolean): boolean {
  for (let block = g.block.getSurroundParent(); block; block = block.getSurroundParent()) {
    if (['repeat', 'count', 'while', 'repeat_until', 'do_while'].includes(block.type)) return true;
    if (withSwitch && block.type === 'switch') return true;
  }
  return false;
}

export const loopBlocks: BlockDef[] = [
  {
    id: 'repeat',
    group: 'loops',
    basic: true,
    shape: 'command',
    args: { TIMES: num(10), DO: body },
    code: (g) => {
      const times = g.value('TIMES', P.shift);
      g.program.counter((name) => {
        g.line(`for (${counterType(g)} ${name} = 0; ${name} < ${times}; ${name}++) {`);
        g.body('DO');
      });
      g.line('}');
    },
  },
  {
    id: 'count',
    group: 'loops',
    shape: 'command',
    args: {
      NAME: { kind: 'newName', default: 'i' },
      FROM: num(0),
      OP: symbols('<', '<=|≤', '>', '>=|≥', '!=|≠'),
      TO: num(10),
      STEP: num(1),
      DO: body,
    },
    code: (g) => {
      const name = g.name('NAME');
      const step = g.literal('STEP');
      const change =
        step === 1
          ? `${name}++`
          : step === -1
            ? `${name}--`
            : step !== null && step < 0
              ? `${name} -= ${-step}`
              : `${name} += ${g.value('STEP')}`;
      g.line(`for (int ${name} = ${g.value('FROM')}; ${name} ${g.field('OP')} ${g.value('TO', P.shift)}; ${change}) {`);
      g.body('DO');
      g.line('}');
    },
  },
  {
    id: 'while',
    group: 'loops',
    shape: 'command',
    args: { IF: question, DO: body },
    code: (g) => {
      g.line(`while (${g.value('IF')}) {`);
      g.body('DO');
      g.line('}');
    },
  },
  {
    id: 'repeat_until',
    group: 'loops',
    basic: true,
    shape: 'command',
    args: { IF: question, DO: body },
    code: (g) => {
      g.line(`while (!${g.value('IF', P.unary)}) {`);
      g.body('DO');
      g.line('}');
    },
  },
  {
    id: 'do_while',
    group: 'loops',
    shape: 'command',
    args: { DO: body, IF: question },
    code: (g) => {
      g.line('do {');
      g.body('DO');
      g.line(`} while (${g.value('IF')});`);
    },
  },
  {
    id: 'break',
    group: 'loops',
    shape: 'command',
    last: true,
    code: (g) => {
      if (!insideLoop(g, true)) g.problem('place');
      g.line('break;');
    },
  },
  {
    id: 'continue',
    group: 'loops',
    shape: 'command',
    last: true,
    code: (g) => {
      if (!insideLoop(g, false)) g.problem('place');
      g.line('continue;');
    },
  },
];
