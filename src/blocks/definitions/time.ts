import { P } from '../generator/writer';
import type { BlockDef } from '../types';
import { choices, num, question } from './args';

export const timeBlocks: BlockDef[] = [
  {
    id: 'delay',
    group: 'time',
    basic: true,
    shape: 'command',
    args: { TIME: num(500), UNIT: choices('unit', 'ms', 's') },
    code: (g) => {
      if (g.field('UNIT') === 'ms') return g.line(`delay(${g.value('TIME')});`);
      const seconds = g.literal('TIME');
      if (seconds !== null) return g.line(`delay(${Math.round(seconds * 1000)});`);
      // Without UL the product would overflow after 32 seconds.
      g.line(`delay(${g.value('TIME', P.multiply)} * 1000UL);`);
    },
  },
  {
    id: 'wait_until',
    group: 'time',
    basic: true,
    shape: 'command',
    args: { IF: question },
    code: (g) => {
      g.line(`while (!${g.value('IF', P.unary)}) {`);
      g.line('}');
    },
  },
  {
    id: 'delay_us',
    group: 'time',
    shape: 'command',
    args: { TIME: num(100) },
    code: (g) => g.line(`delayMicroseconds(${g.value('TIME')});`),
  },
  {
    id: 'elapsed',
    group: 'time',
    shape: 'value',
    gives: 'Number',
    args: { UNIT: choices('elapsed', 'millis', 'micros') },
    code: (g) => [`${g.field('UNIT')}()`, P.postfix],
  },
];
