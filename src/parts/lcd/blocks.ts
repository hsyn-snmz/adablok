import { choices, num, symbols, words } from '@blocks/definitions/args';
import { readDots } from '@blocks/dots';
import type { StatementWriter } from '@blocks/generator/writer';
import { P } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';

function prepare({ program }: StatementWriter): void {
  program.include('Wire.h');
  program.include('hd44780.h');
  program.include('hd44780ioClass/hd44780_I2Cexp.h');
  program.need({ key: 'object lcd', text: 'hd44780_I2Cexp lcd;', place: 'object' });
  program.need({ key: 'begin lcd', text: 'lcd.begin(16, 2);', place: 'setup' });
}

/** People count from 1, the library from 0. */
function setCursor(g: StatementWriter): void {
  const column = g.literal('COLUMN');
  const from = column === null ? `${g.value('COLUMN', P.add)} - 1` : String(column - 1);
  g.line(`lcd.setCursor(${from}, ${g.field('ROW')});`);
}
/** The display has eight places. Place 0 stays free, because `write(0)` has two meanings in C++. */
const symbolNumber = symbols('1', '2', '3', '4', '5', '6', '7');

export const blocks: BlockDef[] = [
  {
    id: 'lcd_print',
    group: 'parts',
    shape: 'command',
    args: { ROW: symbols('0|1', '1|2'), COLUMN: num(1), VALUE: words('merhaba', 'any') },
    code: (g) => {
      prepare(g);
      setCursor(g);
      g.line(`lcd.print(${g.value('VALUE')});`);
    },
  },
  {
    id: 'lcd_scroll',
    group: 'parts',
    shape: 'command',
    args: { DIRECTION: choices('scroll', 'Left', 'Right') },
    code: (g) => {
      prepare(g);
      g.line(`lcd.scrollDisplay${g.field('DIRECTION')}();`);
    },
  },
  {
    id: 'lcd_symbol',
    group: 'parts',
    shape: 'command',
    args: { NUMBER: symbolNumber, DOTS: { kind: 'dots' } },
    code: (g) => {
      prepare(g);
      const number = g.field('NUMBER');
      const rows = readDots(g.field('DOTS'));
      const list = rows.map((row) => `B${row.toString(2).padStart(5, '0')}`).join(', ');
      // The same place can get another picture later in the program.
      const name = g.program.data(`lcdSign${number}`, 'byte', list);
      g.line(`lcd.createChar(${number}, ${name});`);
    },
  },
  {
    id: 'lcd_symbol_print',
    group: 'parts',
    shape: 'command',
    args: { ROW: symbols('0|1', '1|2'), COLUMN: num(1), NUMBER: symbolNumber },
    code: (g) => {
      prepare(g);
      setCursor(g);
      g.line(`lcd.write(${g.field('NUMBER')});`);
    },
  },
  {
    id: 'lcd_clear',
    group: 'parts',
    shape: 'command',
    code: (g) => {
      prepare(g);
      g.line('lcd.clear();');
    },
  },
  {
    id: 'lcd_light',
    group: 'parts',
    shape: 'command',
    args: { STATE: choices('switched', 'on', 'off') },
    code: (g) => {
      prepare(g);
      g.line(g.field('STATE') === 'on' ? 'lcd.backlight();' : 'lcd.noBacklight();');
    },
  },
];
