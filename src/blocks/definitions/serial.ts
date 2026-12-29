import { P, quote, type StatementWriter } from '../generator/writer';
import type { BlockDef } from '../types';
import { choices, num, symbols, words } from './args';

/** The serial monitor has to be started once. A `Serial.begin` of the user takes the place of ours. */
const startSerial = (g: StatementWriter) => {
  const started = g.block.workspace.getBlocksByType('serial_begin').some((block) => block.data !== 'auto');
  if (started) return;
  g.program.need({
    key: 'Serial.begin',
    text: 'Serial.begin(9600);',
    place: 'setup',
    show: { type: 'serial_begin', fields: { SPEED: '9600' } },
  });
};

export const serialBlocks: BlockDef[] = [
  {
    id: 'serial_begin',
    group: 'serial',
    shape: 'command',
    args: { SPEED: symbols('9600', '19200', '38400', '57600', '115200', '300', '1200', '2400', '4800') },
    code: (g) => g.line(`Serial.begin(${g.field('SPEED')});`),
  },
  {
    id: 'serial_print',
    group: 'serial',
    basic: true,
    shape: 'command',
    args: { VALUE: words('merhaba', 'any') },
    code: (g) => {
      startSerial(g);
      g.line(`Serial.print(${g.value('VALUE')});`);
    },
  },
  {
    id: 'serial_println',
    group: 'serial',
    basic: true,
    shape: 'command',
    args: { VALUE: words('merhaba', 'any') },
    code: (g) => {
      startSerial(g);
      g.line(`Serial.println(${g.value('VALUE')});`);
    },
  },
  {
    id: 'graph_send',
    group: 'serial',
    basic: true,
    shape: 'command',
    args: { NAME: { kind: 'text', default: '', word: 'code.graphName' }, VALUE: num(0) },
    code: (g) => {
      startSerial(g);
      // A colon or a comma would end the name.
      const name = g
        .field('NAME')
        .replace(/[:,\s]+/g, ' ')
        .trim();
      if (name) g.line(`Serial.print(${quote(`${name}:`)});`);
      g.line(`Serial.println(${g.value('VALUE')});`);
    },
  },
  {
    id: 'serial_available',
    group: 'serial',
    shape: 'value',
    gives: 'Boolean',
    code: (g) => {
      startSerial(g);
      return ['Serial.available() > 0', P.relation];
    },
  },
  {
    id: 'serial_read',
    group: 'serial',
    shape: 'value',
    gives: (block) => (block.getFieldValue('WHAT') === 'readString' ? 'Text' : 'Number'),
    args: { WHAT: choices('serialRead', 'read', 'parseInt', 'parseFloat', 'readString') },
    code: (g) => {
      startSerial(g);
      return [`Serial.${g.field('WHAT')}()`, P.postfix];
    },
  },
  {
    id: 'serial_read_until',
    group: 'serial',
    shape: 'value',
    gives: 'Text',
    args: { CHAR: { kind: 'char', default: '\\n' } },
    code: (g) => {
      startSerial(g);
      const value = g.field('CHAR');
      return [`Serial.readStringUntil(${/^\\[ntr0\\']$/.test(value) ? `'${value}'` : quote(value, "'")})`, P.postfix];
    },
  },
  {
    id: 'serial_write',
    group: 'serial',
    shape: 'command',
    args: { VALUE: num(65) },
    code: (g) => {
      startSerial(g);
      g.line(`Serial.write(${g.value('VALUE')});`);
    },
  },
];
