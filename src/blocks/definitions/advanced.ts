import { P } from '../generator/writer';
import type { BlockDef } from '../types';
import { body, choices, num, pinFor, symbols } from './args';

const order = symbols('MSBFIRST', 'LSBFIRST');
const BITS: Record<string, number> = {
  '&': P.bitAnd,
  '|': P.bitOr,
  '^': P.bitXor,
  '<<': P.shift,
  '>>': P.shift,
};

export const advancedBlocks: BlockDef[] = [
  {
    id: 'attach_interrupt',
    group: 'advanced',
    shape: 'command',
    args: {
      PIN: pinFor('interrupt'),
      MODE: choices('edge', 'FALLING', 'RISING', 'CHANGE'),
      FUNCTION: { kind: 'useName', of: 'function' },
    },
    code: (g) =>
      g.line(
        `attachInterrupt(digitalPinToInterrupt(${g.pin('PIN', 'read')}), ${g.name('FUNCTION')}, ${g.field('MODE')});`,
      ),
  },
  {
    id: 'detach_interrupt',
    group: 'advanced',
    shape: 'command',
    args: { PIN: pinFor('interrupt') },
    code: (g) => g.line(`detachInterrupt(digitalPinToInterrupt(${g.pin('PIN', 'other')}));`),
  },
  {
    id: 'interrupts',
    group: 'advanced',
    shape: 'command',
    args: { OP: choices('interrupts', 'noInterrupts', 'interrupts') },
    code: (g) => g.line(`${g.field('OP')}();`),
  },
  {
    id: 'pulse_in',
    group: 'advanced',
    shape: 'value',
    gives: 'Number',
    args: { PIN: pinFor('input'), LEVEL: { kind: 'switch' } },
    code: (g) => [`pulseIn(${g.pin('PIN', 'read')}, ${g.field('LEVEL')})`, P.postfix],
  },
  {
    id: 'shift_out',
    group: 'advanced',
    shape: 'command',
    args: { DATA: pinFor('output'), CLOCK: pinFor('output'), ORDER: order, VALUE: num(255) },
    code: (g) =>
      g.line(
        `shiftOut(${g.pin('DATA', 'write')}, ${g.pin('CLOCK', 'write')}, ${g.field('ORDER')}, ${g.value('VALUE')});`,
      ),
  },
  {
    id: 'shift_in',
    group: 'advanced',
    shape: 'value',
    gives: 'Number',
    args: { DATA: pinFor('input'), CLOCK: pinFor('output'), ORDER: order },
    code: (g) => [`shiftIn(${g.pin('DATA', 'read')}, ${g.pin('CLOCK', 'write')}, ${g.field('ORDER')})`, P.postfix],
  },
  {
    id: 'bit_read',
    group: 'advanced',
    shape: 'value',
    gives: 'Number',
    args: { A: num(5), BIT: num(0) },
    code: (g) => [`bitRead(${g.value('A')}, ${g.value('BIT')})`, P.postfix],
  },
  {
    id: 'bit_write',
    group: 'advanced',
    shape: 'command',
    args: { NAME: { kind: 'useName', of: 'variable' }, BIT: num(0), VALUE: num(1) },
    code: (g) => g.line(`bitWrite(${g.name('NAME')}, ${g.value('BIT')}, ${g.value('VALUE')});`),
  },
  {
    id: 'bit_change',
    group: 'advanced',
    shape: 'command',
    args: { NAME: { kind: 'useName', of: 'variable' }, BIT: num(0), OP: choices('bit', 'bitSet', 'bitClear') },
    code: (g) => g.line(`${g.field('OP')}(${g.name('NAME')}, ${g.value('BIT')});`),
  },
  {
    id: 'bit_op',
    group: 'advanced',
    shape: 'value',
    gives: 'Number',
    args: {
      A: num(5),
      OP: {
        kind: 'option',
        options: ['&', '|', '^', '<<', '>>'].map((value) => ({ value, label: value })),
      },
      B: num(3),
    },
    code: (g) => {
      const operator = g.field('OP');
      return [`${g.value('A', P.unary)} ${operator} ${g.value('B', P.unary)}`, BITS[operator]!];
    },
  },
  {
    id: 'bit_not',
    group: 'advanced',
    shape: 'value',
    gives: 'Number',
    args: { A: num(5) },
    code: (g) => [`~${g.value('A', P.unary)}`, P.unary],
  },
  {
    id: 'enum',
    group: 'advanced',
    shape: 'global',
    args: { NAME: { kind: 'newName', default: 'State' }, ITEMS: { kind: 'code', default: 'RED, YELLOW' } },
    code: (g) => g.line(`enum ${g.name('NAME')} { ${g.field('ITEMS')} };`),
  },
  {
    id: 'struct',
    group: 'advanced',
    shape: 'global',
    args: { NAME: { kind: 'newName', default: 'Point' }, DO: body },
    code: (g) => {
      g.line(`struct ${g.name('NAME')} {`);
      g.body('DO');
      g.line('};');
    },
  },
];
