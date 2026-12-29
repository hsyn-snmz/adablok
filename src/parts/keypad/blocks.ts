import { num, symbols } from '@blocks/definitions/args';
import { P, quote, type StatementWriter } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';
import { columnsOf, KEY_LABELS, labelsOf, ROW_PINS } from './keys';

/** Remembers a new key until the program asks for it, whichever block has looked at the keypad. */
const READ = `
void readKeypad() {
  if (!keypad.getKeys()) return;
  for (int i = 0; i < LIST_MAX; i++) {
    if (keypad.key[i].stateChanged && keypad.key[i].kstate == PRESSED) {
      pressedKey = keypad.key[i].kchar;
      keyWaiting = true;
    }
  }
}`;
const NEW = `
bool newKey() {
  readKeypad();
  bool isNew = keyWaiting;
  keyWaiting = false;
  return isNew;
}`;
const DOWN = `
bool keyDown(char wanted) {
  readKeypad();
  int place = keypad.findInList(wanted);
  if (place < 0) return false;
  return keypad.key[place].kstate == PRESSED || keypad.key[place].kstate == HOLD;
}`;
const TEXT = `
String readKeys(int count) {
  String typed = "";
  while ((int)typed.length() < count) {
    if (newKey()) typed += pressedKey;
  }
  return typed;
}`;

/** The pins come from the wires. */
function prepare(g: StatementWriter): void {
  const { program } = g;
  const size = { size: program.circuit.settingOf('keypad', 'size') ?? '4x4' };
  const labels = labelsOf(size);
  const [rows, columns] = [ROW_PINS, columnsOf(size)].map((legs) =>
    legs.map((leg) => program.circuit.pinOf(`keypad.${leg}`)),
  ) as [(string | undefined)[], (string | undefined)[]];
  const pins = [...rows, ...columns];
  if (pins.includes(undefined)) g.problem('wires');
  for (const pin of pins) if (pin) program.usePin(pin, 'other', g.block.id);
  const list = (items: (string | undefined)[]) => items.map((item) => item ?? '?').join(', ');
  const map = labels.map((row) => `{${row.map((label) => quote(label, "'")).join(', ')}}`).join(', ');
  const object = (key: string, text: string) => program.need({ key: `keypad ${key}`, text, place: 'object' });
  program.include('Keypad.h');
  object('map', `char keyMap[4][${columns.length}] = {${map}};`);
  object('rows', `byte rowPins[4] = {${list(rows)}};`);
  object('columns', `byte columnPins[${columns.length}] = {${list(columns)}};`);
  object('object', `Keypad keypad(makeKeymap(keyMap), rowPins, columnPins, 4, ${columns.length});`);
  object('pressed', 'char pressedKey = NO_KEY;');
  object('waiting', 'bool keyWaiting = false;');
}

export const blocks: BlockDef[] = [
  {
    id: 'keypad_pressed',
    group: 'parts',
    shape: 'value',
    gives: 'Boolean',
    code: (g) => {
      prepare(g);
      g.program.helper('readKeypad', READ);
      g.program.helper('newKey', NEW);
      return ['newKey()', P.postfix];
    },
  },
  {
    id: 'keypad_key',
    group: 'parts',
    shape: 'value',
    gives: 'Char',
    code: (g) => {
      prepare(g);
      return ['pressedKey', P.atom];
    },
  },
  {
    id: 'keypad_down',
    group: 'parts',
    shape: 'value',
    gives: 'Boolean',
    args: { KEY: symbols(...KEY_LABELS) },
    code: (g) => {
      prepare(g);
      g.program.helper('readKeypad', READ);
      g.program.helper('keyDown', DOWN);
      return [`keyDown(${quote(g.field('KEY'), "'")})`, P.postfix];
    },
  },
  {
    id: 'keypad_text',
    group: 'parts',
    shape: 'value',
    gives: 'Text',
    args: { COUNT: num(4) },
    code: (g) => {
      prepare(g);
      g.program.helper('readKeypad', READ);
      g.program.helper('newKey', NEW);
      g.program.helper('readKeys', TEXT);
      return [`readKeys(${g.value('COUNT')})`, P.postfix];
    },
  },
];
