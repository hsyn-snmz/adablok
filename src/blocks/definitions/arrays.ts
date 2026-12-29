import { declaredType, kindOfType } from '../declarations';
import { P } from '../generator/writer';
import type { ArgDef, BlockDef } from '../types';
import { anyValue, num } from './args';

const type: ArgDef = { kind: 'type', default: 'int' };
const array: ArgDef = { kind: 'useName', of: 'array' };
const table: ArgDef = { kind: 'useName', of: 'table' };
const gives: BlockDef['gives'] = (block) => kindOfType(declaredType(block, String(block.getFieldValue('NAME') ?? '')));

export const arrayBlocks: BlockDef[] = [
  {
    id: 'array_create',
    group: 'arrays',
    shape: 'both',
    args: { TYPE: type, NAME: { kind: 'newName', default: 'pins' }, ITEMS: { kind: 'code', default: '11, 12, 13' } },
    code: (g) => g.line(`${g.field('TYPE')} ${g.name('NAME')}[] = {${g.field('ITEMS')}};`),
  },
  {
    id: 'array_empty',
    group: 'arrays',
    shape: 'both',
    args: { TYPE: type, NAME: { kind: 'newName', default: 'values' }, SIZE: num(10) },
    code: (g) => g.line(`${g.field('TYPE')} ${g.name('NAME')}[${g.value('SIZE')}];`),
  },
  {
    id: 'table_create',
    group: 'arrays',
    shape: 'both',
    args: { TYPE: type, NAME: { kind: 'newName', default: 'grid' }, ROWS: num(2), COLUMNS: num(3) },
    code: (g) => g.line(`${g.field('TYPE')} ${g.name('NAME')}[${g.value('ROWS')}][${g.value('COLUMNS')}];`),
  },
  {
    id: 'array_get',
    group: 'arrays',
    shape: 'value',
    gives,
    args: { NAME: array, INDEX: num(0) },
    code: (g) => [`${g.name('NAME')}[${g.value('INDEX')}]`, P.postfix],
  },
  {
    id: 'array_set',
    group: 'arrays',
    shape: 'command',
    args: { NAME: array, INDEX: num(0), VALUE: anyValue(9) },
    code: (g) => g.line(`${g.name('NAME')}[${g.value('INDEX')}] = ${g.value('VALUE')};`),
  },
  {
    id: 'array_size',
    group: 'arrays',
    shape: 'value',
    gives: 'Number',
    args: { NAME: array },
    code: (g) => [`sizeof(${g.name('NAME')}) / sizeof(${g.name('NAME')}[0])`, P.multiply],
  },
  {
    id: 'table_get',
    group: 'arrays',
    shape: 'value',
    gives,
    args: { NAME: table, ROW: num(0), COLUMN: num(0) },
    code: (g) => [`${g.name('NAME')}[${g.value('ROW')}][${g.value('COLUMN')}]`, P.postfix],
  },
  {
    id: 'table_set',
    group: 'arrays',
    shape: 'command',
    args: { NAME: table, ROW: num(0), COLUMN: num(0), VALUE: anyValue(9) },
    code: (g) => g.line(`${g.name('NAME')}[${g.value('ROW')}][${g.value('COLUMN')}] = ${g.value('VALUE')};`),
  },
];
