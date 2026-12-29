import { declaredType, kindOfType } from '../declarations';
import { P } from '../generator/writer';
import type { ArgDef, BlockDef } from '../types';
import { anyValue, choices, num, symbols } from './args';

const use: ArgDef = { kind: 'useName', of: 'variable' };

export const variableBlocks: BlockDef[] = [
  {
    id: 'var_create',
    group: 'variables',
    shape: 'both',
    defaultState: { kind: false },
    menu: [{ state: { kind: false } }, { caption: 'nameKind', state: { kind: true } }],
    layout: (state) => [{ key: state['kind'] ? 'textKind' : 'text' }],
    args: {
      KIND: choices('kind', 'const', 'static', 'volatile'),
      TYPE: { kind: 'type', default: 'int' },
      NAME: { kind: 'newName', default: 'x' },
      VALUE: anyValue(0),
    },
    code: (g) => {
      const kind = g.block.getField('KIND') ? `${g.field('KIND')} ` : '';
      const head = `${kind}${g.field('TYPE')} ${g.name('NAME')}`;
      // Fields of a structure have no value of their own.
      if (g.block.getSurroundParent()?.type === 'struct') return g.line(`${head};`);
      g.line(`${head} = ${g.value('VALUE')};`);
    },
  },
  {
    id: 'var_get',
    group: 'variables',
    basic: true,
    shape: 'value',
    menu: false,
    gives: (block) => kindOfType(declaredType(block, String(block.getFieldValue('NAME') ?? ''))),
    args: { NAME: use },
    code: (g) => [g.name('NAME'), P.atom],
  },
  {
    id: 'var_set',
    group: 'variables',
    basic: true,
    shape: 'command',
    args: { NAME: use, VALUE: anyValue(0) },
    code: (g) => g.line(`${g.name('NAME')} = ${g.value('VALUE')};`),
  },
  {
    id: 'var_change',
    group: 'variables',
    basic: true,
    shape: 'command',
    args: { NAME: use, OP: symbols('+=|+', '-=|−', '*=|×', '/=|÷', '%=|%'), VALUE: anyValue(1) },
    code: (g) => g.line(`${g.name('NAME')} ${g.field('OP')} ${g.value('VALUE')};`),
  },
  {
    id: 'var_step',
    group: 'variables',
    shape: 'command',
    args: { NAME: use, OP: choices('step', '++', '--') },
    code: (g) => g.line(`${g.name('NAME')}${g.field('OP')};`),
  },
  {
    id: 'cast',
    group: 'variables',
    shape: 'value',
    gives: (block) => kindOfType(String(block.getFieldValue('TYPE') ?? '')),
    args: { VALUE: num(0), TYPE: { kind: 'type', default: 'float' } },
    code: (g) =>
      g.field('TYPE') === 'String'
        ? [`String(${g.value('VALUE')})`, P.postfix]
        : [`(${g.field('TYPE')})${g.value('VALUE', P.unary)}`, P.unary],
  },
];
