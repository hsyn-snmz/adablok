import { words } from '@blocks/definitions/args';
import { P, type StatementWriter } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';
import { serialAt } from '@shared/circuit/board';

/**
 * The pins come from the wires: what the module sends on TXD arrives at the first one. Gives the name of the serial
 * port: one of the board itself where the wires are on its two pins, otherwise one made by the library.
 */
function prepare(g: StatementWriter): string {
  const { program } = g;
  const from = program.circuit.pinOf('bluetooth.txd');
  const to = program.circuit.pinOf('bluetooth.rxd');
  if (!from || !to) {
    g.problem('wires');
    return 'bluetooth';
  }
  const port = serialAt(program.circuit.board, from, to)?.name;
  if (port) {
    program.need({ key: 'begin bluetooth', text: `${port}.begin(9600);`, place: 'setup' });
    return port;
  }
  program.include('SoftwareSerial.h');
  program.need({ key: 'object bluetooth', text: `SoftwareSerial bluetooth(${from}, ${to});`, place: 'object' });
  program.need({ key: 'begin bluetooth', text: 'bluetooth.begin(9600);', place: 'setup' });
  return 'bluetooth';
}

export const blocks: BlockDef[] = [
  {
    id: 'bluetooth_available',
    group: 'parts',
    shape: 'value',
    gives: 'Boolean',
    code: (g) => [`${prepare(g)}.available() > 0`, P.relation],
  },
  {
    id: 'bluetooth_letter',
    group: 'parts',
    shape: 'value',
    gives: 'Char',
    code: (g) => [`(char)${prepare(g)}.read()`, P.unary],
  },
  {
    id: 'bluetooth_text',
    group: 'parts',
    shape: 'value',
    gives: 'Text',
    code: (g) => [`${prepare(g)}.readString()`, P.postfix],
  },
  {
    id: 'bluetooth_print',
    group: 'parts',
    shape: 'command',
    args: { VALUE: words('merhaba', 'any') },
    code: (g) => {
      const port = prepare(g);
      g.line(`${port}.println(${g.value('VALUE')});`);
    },
  },
];
