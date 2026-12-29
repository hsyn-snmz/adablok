import { num, pinFor } from '@blocks/definitions/args';
import { objectName } from '@blocks/definitions/readings';
import type { StatementWriter } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';

const PINS = { CLK: pinFor('output', 'tm1637.clk'), DIO: pinFor('output', 'tm1637.dio') };

function display(g: StatementWriter): string {
  const [clk, dio] = [g.pin('CLK', 'other'), g.pin('DIO', 'other')];
  const name = objectName('display', clk);
  if (clk !== '?' && dio !== '?') {
    g.program.include('TM1637Display.h');
    g.program.need({ key: `object ${name}`, text: `TM1637Display ${name}(${clk}, ${dio});`, place: 'object' });
    g.program.need({ key: `begin ${name}`, text: `${name}.setBrightness(7);`, place: 'setup' });
  }
  return name;
}

export const blocks: BlockDef[] = [
  {
    id: 'tm_number',
    group: 'parts',
    shape: 'command',
    args: { ...PINS, VALUE: num(42) },
    code: (g) => g.line(`${display(g)}.showNumberDec(${g.value('VALUE')});`),
  },
  {
    id: 'tm_clear',
    group: 'parts',
    shape: 'command',
    args: PINS,
    code: (g) => g.line(`${display(g)}.clear();`),
  },
];
