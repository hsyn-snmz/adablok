import type { TFunction } from 'i18next';
import { newPart, newProject } from '@shared/circuit/new-project';
import type { Circuit } from '@shared/project-schema';
import { block as b, get, program, type Sections, type State } from '@blocks/build';
import { DEFINITIONS, definition, PART_BLOCKS } from '@blocks/definitions';
import { GROUPS } from '@blocks/palette';
import type { BlockDef, GroupId } from '@blocks/types';
import { translated } from '../home/examples';

/** Block groups in the order of the menu; each has one page. */
export const LESSON_GROUPS = Object.keys(GROUPS) as GroupId[];
/** These only appear inside the fields of other blocks. */
export const INNER_BLOCKS: ReadonlySet<string> = new Set(['pin', 'note']);

const shown = (def: BlockDef) => !INNER_BLOCKS.has(def.id);
/** Blocks of a page: the ones of the Basic view first. */
export function lessonBlocks(group: GroupId): { basic: BlockDef[]; more: BlockDef[] } {
  const all = DEFINITIONS.filter((def) => def.group === group && shown(def));
  return { basic: all.filter((def) => def.basic), more: all.filter((def) => !def.basic) };
}
/** Blocks that belong to a part, by the part. */
export const partLessons = (): [part: string, blocks: BlockDef[]][] =>
  [...PART_BLOCKS]
    .map(([part, blocks]): [string, BlockDef[]] => [part, blocks.filter((def) => def.group === 'parts')])
    .filter(([, blocks]) => blocks.length > 0);

const PAGE = 'blocks-';
export const lessonPage = (group: GroupId): string => PAGE + group;
/** Group of a library page, when the page is one about blocks. */
export function lessonGroup(page: string): GroupId | undefined {
  const group = page.startsWith(PAGE) ? (page.slice(PAGE.length) as GroupId) : undefined;
  return group && LESSON_GROUPS.includes(group) ? group : undefined;
}

// --- Circuits ----------------------------------------------------------------------------------------
/** Parts with their legs and the pins these go to, written as `led anode:13`. The pictures in the blocks come from it. */
function wired(...parts: string[]): Circuit {
  const project = newProject('');
  parts.forEach((text, index) => {
    const [type, ...legs] = text.split(' ') as [string, ...string[]];
    const id = `part${index}`;
    project.parts.push(newPart(type, 900, index * 200, id));
    for (const leg of legs) {
      const [pin, to] = leg.split(':') as [string, string];
      project.wires.push({
        id: `${id}-${pin}`,
        from: { part: 'uno1', pin: to },
        to: { part: id, pin },
        color: '#343A46',
      });
    }
  });
  return { parts: project.parts, wires: project.wires };
}
const button = 'button a1:2 b2:GND1';
const DESK = [
  'led anode:13 cathode:GND1',
  'led anode:12 cathode:GND1',
  'led anode:9 cathode:GND1',
  'buzzer plus:8 minus:GND1',
  button,
  'potentiometer a:GND1 middle:A0 b:5V',
];
const led = DESK[0]!;
const power = 'gnd:GND1 vcc:5V';
const CIRCUITS: Record<string, string[]> = {
  switch_on: [led, 'switch common:4 left:GND1'],
  stick_read: [`joystick gnd:GND1 vcc:5V vrx:A0 vry:A1 sw:2`],
  stick_pressed: [led, `joystick gnd:GND1 vcc:5V vrx:A0 vry:A1 sw:2`],
  light_read: [led, 'ldr a:A0 b:5V'],
  ntc_read: ['ntc a:A0 b:5V'],
  soil_read: [led, `soil ${power} ao:A0`],
  water_read: ['buzzer plus:8 minus:GND1', 'water gnd:GND1 vcc:5V s:A0'],
  sound_heard: [led, `sound-sensor ${power} do:3 ao:A0`],
  sound_read: [`sound-sensor ${power} do:3 ao:A0`],
  line_seen: [led, `line-sensor ${power} out:5`],
  rain_read: ['buzzer plus:8 minus:GND1', `rain ${power} ao:A0`],
  lm35_read: ['lm35 vcc:5V out:A0 gnd:GND1'],
  motion_seen: [led, `pir ${power} out:2`],
  tilted: [led, `tilt ${power} do:2`],
  color: [led, `color-sensor ${power} scl:A5 sda:A4`],
  obstacle_seen: [led, `obstacle-sensor ${power} out:6`],
  distance: [`hcsr04 ${power} trig:7 echo:6`],
  dht_read: [`dht11 ${power} data:4`],
  servo_write: [`servo ${power} signal:9`],
  relay_set: [`relay ${power} in:4`],
  digit_show: ['digit a:8 b:7 c:6 d:5 e:4 f:3 g:2 com1:GND1'],
  motor: ['l298n gnd:GND1 in1:7 in2:8 ena:5'],
  rgb: ['rgb red:11 green:10 blue:9 common:GND1'],
  stepper: ['stepper in1:8 in2:9 in3:10 in4:11', 'supply-5v'],
  ring: [`led-ring ${power} di:6`],
  tm: [`tm1637 ${power} clk:2 dio:3`],
  bluetooth: [led, `bluetooth ${power} txd:2 rxd:3`],
  keypad: [led, 'keypad r1:9 r2:8 r3:7 r4:6 c1:5 c2:4 c3:3 c4:2'],
  remote: [led, `ir-receiver ${power} out:2`],
  lcd: [`lcd ${power} sda:A4 scl:A5`],
};
/** What the example of a block is connected to. */
export const circuitOfLesson = (id: string): Circuit => wired(...(CIRCUITS[id] ?? CIRCUITS[id.split('_')[0]!] ?? DESK));

// --- Programs ----------------------------------------------------------------------------------------
const set = (pin: string, value: 'HIGH' | 'LOW') => b('digital_write', { PIN: pin, VALUE: value });
const wait = (time: number, unit: 'ms' | 's' = 'ms') => b('delay', { TIME: time, UNIT: unit });
const line = (value: string | number | State) => b('serial_println', { VALUE: value });
const print = (value: string | number | State) => b('serial_print', { VALUE: value });
const make = (name: string, value: number | string | State = 0, type = 'int') =>
  b('var_create', { TYPE: type, NAME: name, VALUE: value });
const change = (name: string, value: number | string | State) => b('var_set', { NAME: name, VALUE: value });
const math = (x: number | State, op: string, y: number | State) => b('arithmetic', { A: x, OP: op, B: y });
const than = (x: State, op: string, y: number | State) => b('compare', { A: x, OP: op, B: y });
const when = (question: State, yes: State[], no?: State[]) =>
  b('if', { IF0: question, DO0: yes, ...(no ? { ELSE: no } : {}) }, { more: 0, other: Boolean(no) });
const pressed = () => b('is_pressed', { PIN: '2' });
const knob = () => b('analog_read', { PIN: 'A0' });
const glow = (value: number | State) => b('analog_write', { PIN: '9', VALUE: value });
const beep = (note: string | State, time: number) => b('tone_for', { PIN: '8', NOTE: note, TIME: time });
const on = () => set('13', 'HIGH');
const off = () => set('13', 'LOW');
const lamp = (question: State) => when(question, [on()], [off()]);
const blink = (time = 500) => [on(), wait(time), off(), wait(time)];
const count = (from: number, op: string, to: number | State, step: number, inside: State[]) =>
  b('count', { NAME: 'i', FROM: from, OP: op, TO: to, STEP: step, DO: inside });
const cpp = (code: string) => b('cpp_value', { CODE: code });
const func = (name: string, inside: State[], returns = 'void', params: { type: string; name: string }[] = []) =>
  b(
    'function',
    { NAME: name, DO: inside, ...Object.fromEntries(params.map((item, n) => [`PARAM${n}`, item.name])) },
    { returns, params },
  );
const call = (type: 'call' | 'call_value', name: string, values: number[] = [], returns = 'void') =>
  b(
    type,
    { NAME: name, ...Object.fromEntries(values.map((value, n) => [`ARG${n}`, value])) },
    {
      returns,
      params: values.map(() => ({ type: 'int', name: '$number' })),
    },
  );
const number = { type: 'int', name: '$number' };
const word = () => make('$message', 'Arduino', 'String');
const row = (type: string, name: string, items: string) => b('array_create', { TYPE: type, NAME: name, ITEMS: items });
const melody = () => row('int', '$notes', '262, 294, 330, 349');
const shift = { DATA: '4', CLOCK: '5', ORDER: 'MSBFIRST' };
/** A number that an interrupt changes; `volatile` makes the program always look it up. */
const counted = () => b('var_create', { KIND: 'volatile', TYPE: 'int', NAME: '$count', VALUE: 0 }, { kind: true });
const flash = () => func('$flash', blink(200));
const MOTOR = { FORWARD: '7', BACKWARD: '8', POWER: '5' };
const RGB = { REDPIN: '11', GREENPIN: '10', BLUEPIN: '9' };
const RING = { PIN: '6' };
const TM = { CLK: '2', DIO: '3' };
const heart = () => b('lcd_symbol', { NUMBER: '1', DOTS: '0,10,31,31,14,4,0,0' });
const putHeart = () => b('lcd_symbol_print', { ROW: '0', COLUMN: 1, NUMBER: '1' });
const lcd = (value: string | State) => b('lcd_print', { ROW: '0', COLUMN: 1, VALUE: value });
const reads = (id: string, pin = 'A0') => ({ loop: [line(b(id, { PIN: pin })), wait(200)] });

/** A small working program for every block. */
export const LESSONS: Readonly<Record<string, Sections>> = {
  // Structure
  globals: {
    globals: [make('$count')],
    loop: [b('var_step', { NAME: '$count', OP: '++' }), line(get('$count')), wait(1, 's')],
  },
  setup: { setup: [line('$helloWorld')], loop: blink() },
  loop: { loop: blink() },
  comment: { loop: [b('comment', { TEXT: '$lampNote' }), ...blink()] },
  include: {
    globals: [b('include', { LIB: 'EEPROM.h' })],
    setup: [line(cpp('EEPROM.read(0)'))],
  },
  define: { globals: [b('define', { NAME: 'LIMIT', VALUE: '500' })], loop: [lamp(than(knob(), '>', get('LIMIT')))] },
  // Pins
  digital_write: { loop: blink() },
  analog_write: { loop: [glow(255), wait(1, 's'), glow(20), wait(1, 's')] },
  is_pressed: { loop: [lamp(pressed())] },
  digital_read: { loop: [line(b('digital_read', { PIN: '2' })), wait(200)] },
  analog_read: { loop: [line(knob()), wait(200)] },
  pin_mode: {
    setup: [b('pin_mode', { PIN: '2', MODE: 'INPUT_PULLUP' })],
    loop: [line(b('digital_read', { PIN: '2' })), wait(200)],
  },
  level: { loop: [lamp(than(b('digital_read', { PIN: '2' }), '==', b('level', { LEVEL: 'LOW' })))] },
  analog_reference: { setup: [b('analog_reference', { REF: 'INTERNAL' })], loop: [line(knob()), wait(200)] },
  // Time
  delay: { loop: blink() },
  wait_until: { loop: [b('wait_until', { IF: pressed() }), on(), wait(1, 's'), off()] },
  delay_us: {
    loop: [set('8', 'HIGH'), b('delay_us', { TIME: 500 }), set('8', 'LOW'), b('delay_us', { TIME: 500 })],
  },
  elapsed: { loop: [line(math(b('elapsed', { UNIT: 'millis' }), '/', 1000)), wait(1, 's')] },
  // Sound
  tone: { loop: [b('tone', { PIN: '8', NOTE: '440' }), wait(500), b('no_tone', { PIN: '8' }), wait(500)] },
  tone_for: { loop: [beep('880', 100), wait(1, 's')] },
  tone_beat: {
    loop: [
      ...['262', '262', '392', '392'].map((note) => b('tone_beat', { PIN: '8', NOTE: note, BEAT: '500' })),
      wait(1, 's'),
    ],
  },
  song: { loop: [when(pressed(), [b('song', { PIN: '8', SONG: 'birthday' })])] },
  jingle: { loop: [when(pressed(), [b('jingle', { PIN: '8', SONG: 'doorbell' })])] },
  no_tone: { loop: [when(pressed(), [b('tone', { PIN: '8', NOTE: '440' })], [b('no_tone', { PIN: '8' })])] },
  // Logic
  if: { loop: [lamp(than(knob(), '>', 500))] },
  compare: { loop: [lamp(than(knob(), '<', 300))] },
  logic_op: { loop: [lamp(b('logic_op', { A: than(knob(), '>', 300), OP: '&&', B: than(knob(), '<', 700) }))] },
  switch: {
    loop: [
      b(
        'switch',
        {
          VALUE: b('random', { FROM: 1, TO: 2 }),
          CASE0: 1,
          DO0: [beep('262', 200)],
          CASE1: 2,
          DO1: [beep('523', 200)],
        },
        { cases: 2 },
      ),
      wait(1, 's'),
    ],
  },
  not: { loop: [lamp(b('not', { A: pressed() }))] },
  bool: {
    globals: [make('$lampOn', b('bool', { VALUE: 'false' }), 'bool')],
    loop: [when(pressed(), [change('$lampOn', b('bool', { VALUE: 'true' }))]), when(get('$lampOn'), [on()])],
  },
  ternary: { loop: [glow(b('ternary', { IF: pressed(), A: 255, B: 20 }))] },
  // Loops
  repeat: { loop: [b('repeat', { TIMES: 3, DO: blink(200) }), wait(2, 's')] },
  repeat_until: { loop: [b('repeat_until', { IF: pressed(), DO: blink(200) }), beep('880', 200), wait(1, 's')] },
  count: { loop: [count(0, '<=', 255, 5, [glow(get('i')), wait(20)])] },
  while: { loop: [b('while', { IF: pressed(), DO: blink(100) })] },
  do_while: {
    globals: [make('$number')],
    loop: [
      b('do_while', { DO: [change('$number', b('random', { FROM: 1, TO: 6 }))], IF: than(get('$number'), '==', 3) }),
      line(get('$number')),
      wait(1, 's'),
    ],
  },
  break: { loop: [b('repeat', { TIMES: 20, DO: [when(pressed(), [b('break')]), ...blink(100)] }), wait(2, 's')] },
  continue: {
    setup: [count(1, '<=', 10, 1, [when(than(get('i'), '==', 5), [b('continue')]), line(get('i'))])],
  },
  // Variables
  var_get: { globals: [make('$knob')], loop: [change('$knob', knob()), line(get('$knob')), wait(200)] },
  var_set: { globals: [make('$knob')], loop: [change('$knob', knob()), lamp(than(get('$knob'), '>', 500))] },
  var_change: {
    globals: [make('$number', 100)],
    loop: [line(get('$number')), b('var_change', { NAME: '$number', OP: '-=', VALUE: 10 }), wait(1, 's')],
  },
  var_create: {
    globals: [make('$count')],
    loop: [b('var_step', { NAME: '$count', OP: '++' }), line(get('$count')), wait(1, 's')],
  },
  var_step: {
    globals: [make('$count', 10)],
    loop: [line(get('$count')), b('var_step', { NAME: '$count', OP: '--' }), wait(1, 's')],
  },
  cast: {
    loop: [line(math(math(b('cast', { VALUE: knob(), TYPE: 'float' }), '*', 5), '/', 1023)), wait(200)],
  },
  // Math
  arithmetic: { loop: [glow(math(knob(), '/', 4))] },
  random: { loop: [line(b('random', { FROM: 1, TO: 6 })), wait(1, 's')] },
  map: { loop: [glow(b('map', { VALUE: knob(), A: 0, B: 1023, C: 0, D: 255 }))] },
  constrain: { loop: [glow(b('constrain', { VALUE: math(knob(), '/', 4), A: 30, B: 200 }))] },
  number: { setup: [line(math(b('number', { NUM: 12 }), '*', b('number', { NUM: 7 })))] },
  random_seed: {
    setup: [b('random_seed', { VALUE: b('analog_read', { PIN: 'A5' }) })],
    loop: [line(b('random', { FROM: 1, TO: 6 })), wait(1, 's')],
  },
  min_max: {
    globals: [make('$score')],
    loop: [change('$score', b('min_max', { A: get('$score'), B: knob(), OP: 'max' })), line(get('$score')), wait(200)],
  },
  math_one: { loop: [line(b('math_one', { VALUE: math(knob(), '-', 512), OP: 'abs' })), wait(200)] },
  pow: { setup: [line(b('pow', { A: 2, B: 8 }))] },
  // Arrays
  array_create: {
    globals: [melody()],
    loop: [count(0, '<', 4, 1, [beep(b('array_get', { NAME: '$notes', INDEX: get('i') }), 300), wait(400)])],
  },
  array_empty: {
    globals: [b('array_empty', { TYPE: 'int', NAME: '$readings', SIZE: 5 })],
    loop: [
      count(0, '<', 5, 1, [b('array_set', { NAME: '$readings', INDEX: get('i'), VALUE: knob() }), wait(200)]),
      line(b('array_get', { NAME: '$readings', INDEX: 0 })),
    ],
  },
  array_get: {
    globals: [melody()],
    loop: [beep(b('array_get', { NAME: '$notes', INDEX: b('random', { FROM: 0, TO: 3 }) }), 300), wait(400)],
  },
  array_set: {
    globals: [melody()],
    setup: [
      b('array_set', { NAME: '$notes', INDEX: 0, VALUE: 523 }),
      line(b('array_get', { NAME: '$notes', INDEX: 0 })),
    ],
  },
  array_size: { globals: [melody()], setup: [line(b('array_size', { NAME: '$notes' }))] },
  table_create: {
    globals: [b('table_create', { TYPE: 'int', NAME: '$table', ROWS: 2, COLUMNS: 3 })],
    setup: [
      b('table_set', { NAME: '$table', ROW: 0, COLUMN: 0, VALUE: 5 }),
      b('table_set', { NAME: '$table', ROW: 1, COLUMN: 2, VALUE: 9 }),
      line(b('table_get', { NAME: '$table', ROW: 1, COLUMN: 2 })),
    ],
  },
  table_get: {
    globals: [b('table_create', { TYPE: 'int', NAME: '$table', ROWS: 2, COLUMNS: 3 })],
    setup: [
      b('table_set', { NAME: '$table', ROW: 1, COLUMN: 2, VALUE: 9 }),
      line(b('table_get', { NAME: '$table', ROW: 1, COLUMN: 2 })),
    ],
  },
  table_set: {
    globals: [b('table_create', { TYPE: 'int', NAME: '$table', ROWS: 2, COLUMNS: 3 })],
    setup: [
      b('table_set', { NAME: '$table', ROW: 0, COLUMN: 1, VALUE: knob() }),
      line(b('table_get', { NAME: '$table', ROW: 0, COLUMN: 1 })),
    ],
  },
  // Text
  text: { globals: [make('$message', b('text', { TEXT: 'Arduino' }), 'String')], setup: [line(get('$message'))] },
  char: {
    globals: [word()],
    loop: [lamp(than(b('char_at', { A: get('$message'), INDEX: 0 }), '==', b('char', { CHAR: 'A' })))],
  },
  join: { loop: [line(b('join', { A: 'A0 = ', B: knob() })), wait(200)] },
  text_length: { globals: [word()], setup: [line(b('text_length', { A: get('$message') }))] },
  char_at: { globals: [word()], setup: [line(b('char_at', { A: get('$message'), INDEX: 0 }))] },
  substring: { globals: [word()], setup: [line(b('substring', { A: get('$message'), FROM: 0, TO: 3 }))] },
  index_of: { globals: [word()], setup: [line(b('index_of', { A: get('$message'), B: 'd' }))] },
  text_replace: {
    globals: [word()],
    setup: [b('text_replace', { NAME: '$message', A: 'o', B: '0' }), line(get('$message'))],
  },
  text_change: {
    globals: [word()],
    setup: [b('text_change', { NAME: '$message', OP: 'toUpperCase' }), line(get('$message'))],
  },
  text_test: {
    globals: [word()],
    loop: [lamp(b('text_test', { A: get('$message'), B: 'Ard', OP: 'startsWith' }))],
  },
  to_number: { setup: [line(math(b('to_number', { A: '42', OP: 'toInt' }), '+', 8))] },
  char_test: {
    globals: [word()],
    loop: [lamp(b('char_test', { A: b('char_at', { A: get('$message'), INDEX: 0 }), OP: 'isDigit' }))],
  },
  // Functions
  function: { loop: [call('call', '$flash'), wait(1, 's')], functions: [flash()] },
  call: { loop: [call('call', '$flash'), call('call', '$flash'), wait(2, 's')], functions: [flash()] },
  call_value: {
    setup: [line(call('call_value', '$double', [21], 'int'))],
    functions: [func('$double', [b('return_value', { VALUE: math(get('$number'), '*', 2) })], 'int', [number])],
  },
  return_value: {
    setup: [line(call('call_value', '$double', [5], 'int'))],
    functions: [func('$double', [b('return_value', { VALUE: math(get('$number'), '*', 2) })], 'int', [number])],
  },
  return: {
    loop: [call('call', '$flash')],
    functions: [func('$flash', [when(pressed(), [b('return')]), ...blink(200)])],
  },
  // Serial monitor
  serial_print: { loop: [print('A0 = '), line(knob()), wait(200)] },
  serial_println: { loop: [line(knob()), wait(200)] },
  graph_send: { loop: [b('graph_send', { NAME: 'A0', VALUE: knob() }), wait(50)] },
  serial_begin: { setup: [b('serial_begin', { SPEED: '9600' })], loop: [line(knob()), wait(200)] },
  serial_available: {
    globals: [make('$letter', 'a', 'char')],
    loop: [
      when(b('serial_available'), [
        change('$letter', b('serial_read', { WHAT: 'read' })),
        lamp(than(get('$letter'), '==', b('char', { CHAR: '1' }))),
      ]),
    ],
  },
  serial_read: {
    loop: [when(b('serial_available'), [line(math(b('serial_read', { WHAT: 'parseInt' }), '*', 2))])],
  },
  serial_read_until: {
    globals: [make('$message', '', 'String')],
    loop: [
      when(b('serial_available'), [change('$message', b('serial_read_until', { CHAR: '\\n' })), line(get('$message'))]),
    ],
  },
  serial_write: { setup: [b('serial_write', { VALUE: 65 })] },
  // Advanced
  attach_interrupt: {
    globals: [counted()],
    setup: [b('attach_interrupt', { PIN: '2', MODE: 'FALLING', FUNCTION: '$countUp' })],
    loop: [line(get('$count')), wait(500)],
    functions: [func('$countUp', [b('var_step', { NAME: '$count', OP: '++' })])],
  },
  detach_interrupt: {
    globals: [counted()],
    setup: [b('attach_interrupt', { PIN: '2', MODE: 'FALLING', FUNCTION: '$countUp' })],
    loop: [when(than(get('$count'), '>=', 5), [b('detach_interrupt', { PIN: '2' }), on()])],
    functions: [func('$countUp', [b('var_step', { NAME: '$count', OP: '++' })])],
  },
  interrupts: {
    globals: [counted()],
    setup: [b('attach_interrupt', { PIN: '2', MODE: 'FALLING', FUNCTION: '$countUp' })],
    loop: [
      b('interrupts', { OP: 'noInterrupts' }),
      change('$count', 0),
      b('interrupts', { OP: 'interrupts' }),
      wait(1, 's'),
      line(get('$count')),
    ],
    functions: [func('$countUp', [b('var_step', { NAME: '$count', OP: '++' })])],
  },
  pulse_in: { loop: [line(b('pulse_in', { PIN: '2', LEVEL: 'LOW' }))] },
  shift_out: {
    setup: [set('6', 'LOW'), b('shift_out', { ...shift, VALUE: 170 }), set('6', 'HIGH')],
  },
  shift_in: { loop: [line(b('shift_in', shift)), wait(200)] },
  bit_read: { setup: [count(7, '>=', 0, -1, [print(b('bit_read', { A: 5, BIT: get('i') }))])] },
  bit_write: {
    globals: [make('$number')],
    setup: [b('bit_write', { NAME: '$number', BIT: 2, VALUE: 1 }), line(get('$number'))],
  },
  bit_change: {
    globals: [make('$number')],
    setup: [b('bit_change', { NAME: '$number', BIT: 3, OP: 'bitSet' }), line(get('$number'))],
  },
  bit_op: { setup: [line(b('bit_op', { A: 6, OP: '&', B: 3 }))] },
  bit_not: { setup: [line(b('bit_not', { A: 5 }))] },
  enum: {
    globals: [b('enum', { NAME: 'Lamp', ITEMS: 'RED, GREEN' }), make('$number', cpp('GREEN'))],
    loop: [lamp(than(get('$number'), '==', cpp('GREEN')))],
  },
  struct: {
    globals: [
      b('struct', { NAME: 'Point', DO: [make('x'), make('y')] }),
      b('cpp_global', { CODE: 'Point place = {3, 4};' }),
    ],
    setup: [line(cpp('place.x'))],
  },
  // C++
  cpp_line: {
    setup: [b('pin_mode', { PIN: '13', MODE: 'OUTPUT' })],
    loop: [b('cpp_line', { CODE: 'digitalWrite(13, !digitalRead(13));' }), wait(500)],
  },
  cpp_value: { loop: [glow(cpp('analogRead(A0) / 4'))] },
  cpp_global: {
    globals: [b('cpp_global', { CODE: 'float ratio = 5.0 / 1023;' })],
    loop: [line(math(knob(), '*', cpp('ratio'))), wait(200)],
  },
  // Parts
  pot_read: { loop: [glow(math(b('pot_read', { PIN: 'A0' }), '/', 4))] },
  light_read: { loop: [lamp(than(b('light_read', { PIN: 'A0' }), '<', 300))] },
  soil_read: { loop: [lamp(than(b('soil_read', { PIN: 'A0' }), '>', 600)), wait(1, 's')] },
  water_read: { loop: [when(than(b('water_read', { PIN: 'A0' }), '>', 300), [beep('880', 200)]), wait(500)] },
  rain_read: { loop: [when(than(b('rain_read', { PIN: 'A0' }), '<', 500), [beep('880', 200)]), wait(500)] },
  lm35_read: {
    globals: [make('$degrees', 0, 'float')],
    loop: [
      change('$degrees', b('lm35_read', { PIN: 'A0' })),
      line(math(math(get('$degrees'), '*', 500), '/', 1023)),
      wait(500),
    ],
  },
  motion_seen: { loop: [lamp(b('motion_seen', { PIN: '2' }))] },
  tilted: { loop: [lamp(b('tilted', { PIN: '2' }))] },
  color_is: { loop: [lamp(b('color_is', { COLOR: 'red' }))] },
  color_read: { loop: [line(b('color_read', { COLOR: 'red' })), wait(200)] },
  switch_on: { loop: [lamp(b('switch_on', { PIN: '4' }))] },
  stick_read: reads('stick_read'),
  stick_pressed: { loop: [lamp(b('stick_pressed', { PIN: '2' }))] },
  sound_heard: { loop: [when(b('sound_heard', { PIN: '3' }), [on(), wait(1, 's'), off()])] },
  sound_read: reads('sound_read'),
  line_seen: { loop: [lamp(b('line_seen', { PIN: '5' }))] },
  obstacle_seen: { loop: [lamp(b('obstacle_seen', { PIN: '6' }))] },
  relay_set: {
    loop: [
      b('relay_set', { PIN: '4', STATE: 'on' }),
      wait(1, 's'),
      b('relay_set', { PIN: '4', STATE: 'off' }),
      wait(1, 's'),
    ],
  },
  servo_write: {
    loop: [
      b('servo_write', { PIN: '9', ANGLE: 0 }),
      wait(1, 's'),
      b('servo_write', { PIN: '9', ANGLE: 90 }),
      wait(1, 's'),
    ],
  },
  distance: { loop: [line(b('distance', { TRIG: '7', ECHO: '6' })), wait(200)] },
  dht_read: { loop: [line(b('dht_read', { PIN: '4', WHAT: 'readTemperature' })), wait(2, 's')] },
  ntc_read: reads('ntc_read'),
  lcd_print: { setup: [lcd('$helloWorld')] },
  lcd_scroll: { setup: [lcd('$helloWorld')], loop: [b('lcd_scroll', { DIRECTION: 'Right' }), wait(500)] },
  lcd_symbol: { setup: [heart(), putHeart()] },
  lcd_symbol_print: { setup: [heart(), putHeart()] },
  lcd_clear: { loop: [lcd('$helloWorld'), wait(1, 's'), b('lcd_clear'), wait(1, 's')] },
  lcd_light: {
    setup: [lcd('$helloWorld')],
    loop: [b('lcd_light', { STATE: 'on' }), wait(1, 's'), b('lcd_light', { STATE: 'off' }), wait(1, 's')],
  },
  ring_pixel: {
    setup: [
      b('ring_pixel', { ...RING, NUMBER: 0, COLOR: 'red' }),
      b('ring_pixel', { ...RING, NUMBER: 4, COLOR: 'blue' }),
    ],
  },
  ring_mix: { setup: [b('ring_mix', { ...RING, NUMBER: 0, RED: 255, GREEN: 80, BLUE: 0 })] },
  ring_fill: {
    loop: [
      b('ring_fill', { ...RING, COLOR: 'green' }),
      wait(1, 's'),
      b('ring_fill', { ...RING, COLOR: 'purple' }),
      wait(1, 's'),
    ],
  },
  ring_rainbow: { loop: [count(0, '<=', 255, 1, [b('ring_rainbow', { ...RING, START: get('i') }), wait(10)])] },
  ring_brightness: {
    setup: [b('ring_brightness', { ...RING, VALUE: 20 }), b('ring_fill', { ...RING, COLOR: 'white' })],
  },
  ring_clear: {
    loop: [b('ring_fill', { ...RING, COLOR: 'red' }), wait(500), b('ring_clear', RING), wait(500)],
  },
  stepper_turn: {
    loop: [
      b('stepper_turn', { DEGREES: 90, DIRECTION: 'Right' }),
      wait(1, 's'),
      b('stepper_turn', { DEGREES: 90, DIRECTION: 'Left' }),
      wait(1, 's'),
    ],
  },
  stepper_steps: { loop: [b('stepper_steps', { STEPS: 512, DIRECTION: 'Right' }), wait(1, 's')] },
  stepper_speed: {
    setup: [b('stepper_speed', { SPEED: 5 })],
    loop: [b('stepper_turn', { DEGREES: 360, DIRECTION: 'Right' }), wait(1, 's')],
  },
  tm_number: { loop: [b('tm_number', { ...TM, VALUE: math(b('elapsed', { UNIT: 'millis' }), '/', 1000) }), wait(100)] },
  tm_clear: { loop: [b('tm_number', { ...TM, VALUE: 42 }), wait(500), b('tm_clear', TM), wait(500)] },
  digit_show: { loop: [b('digit_show', { VALUE: b('random', { FROM: 1, TO: 6 }) }), wait(1, 's')] },
  rgb_color: {
    loop: [
      b('rgb_color', { ...RGB, COLOR: 'purple' }),
      wait(1, 's'),
      b('rgb_color', { ...RGB, COLOR: 'green' }),
      wait(1, 's'),
    ],
  },
  rgb_mix: { loop: [b('rgb_mix', { ...RGB, RED: 255, GREEN: 80, BLUE: 0 })] },
  motor_run: {
    loop: [
      b('motor_run', { ...MOTOR, DIRECTION: 'forward', SPEED: 200 }),
      wait(2, 's'),
      b('motor_stop', MOTOR),
      wait(2, 's'),
    ],
  },
  motor_stop: {
    loop: [
      b('motor_run', { ...MOTOR, DIRECTION: 'forward', SPEED: 200 }),
      wait(2, 's'),
      b('motor_stop', MOTOR),
      wait(2, 's'),
    ],
  },
  bluetooth_available: {
    loop: [when(b('bluetooth_available'), [lamp(than(b('bluetooth_letter'), '==', b('char', { CHAR: '1' })))])],
  },
  bluetooth_letter: {
    globals: [make('$letter', b('char', { CHAR: 'S' }), 'char')],
    loop: [
      when(b('bluetooth_available'), [
        change('$letter', b('bluetooth_letter')),
        lamp(than(get('$letter'), '==', b('char', { CHAR: 'F' }))),
      ]),
    ],
  },
  bluetooth_text: { loop: [when(b('bluetooth_available'), [line(b('bluetooth_text'))])] },
  bluetooth_print: { loop: [b('bluetooth_print', { VALUE: b('elapsed', { UNIT: 'millis' }) }), wait(1, 's')] },
  keypad_pressed: { loop: [when(b('keypad_pressed'), [line(b('keypad_key'))])] },
  keypad_key: {
    loop: [when(b('keypad_pressed'), [lamp(than(b('keypad_key'), '==', b('char', { CHAR: '5' })))])],
  },
  keypad_down: { loop: [lamp(b('keypad_down', { KEY: '5' }))] },
  keypad_text: { loop: [lamp(b('compare', { A: b('keypad_text', { COUNT: 4 }), OP: '==', B: '1234' }))] },
  remote_pressed: { loop: [when(b('remote_pressed', { PIN: '2' }), [line(b('remote_key'))])] },
  remote_key: { loop: [when(b('remote_pressed', { PIN: '2' }), [line(b('remote_key'))])] },
  remote_button: {
    loop: [
      when(b('remote_pressed', { PIN: '2' }), [lamp(than(b('remote_key'), '==', b('remote_button', { KEY: '12' })))]),
    ],
  },
};

type Walk = { block: State; line: string };
/** The first block of a type in a program, and the command that writes its C++. */
function find(type: string, states: State[]): Walk | null {
  const visit = (state: State | undefined, line: string): Walk | null => {
    if (!state) return null;
    const own = definition(state.type)?.shape === 'value' ? line : state.id!;
    if (state.type === type) return { block: state, line: own };
    for (const { block, shadow } of Object.values(state.inputs ?? {})) {
      const found = visit(block ?? shadow, own);
      if (found) return found;
    }
    return visit(state.next?.block, line);
  };
  for (const state of states) {
    const found = visit(state, state.id!);
    if (found) return found;
  }
  return null;
}

export interface Lesson {
  blocks: Record<string, unknown>;
  circuit: Circuit;
  /** The block as it comes out of the menu, with the names of the example. */
  alone: State;
  /** Id of the block in the example, and of the block whose lines contain it. */
  id: string;
  line: string;
}
export function lessonOf(type: string, t: TFunction): Lesson {
  const circuit = circuitOfLesson(type);
  const { blocks } = translated({ ...circuit, blocks: program(LESSONS[type]!) }, t) as unknown as {
    blocks: { blocks: { blocks: State[] } };
  };
  const found = find(type, blocks.blocks.blocks)!;
  const { fields, extraState } = found.block;
  const inputs = Object.fromEntries(
    Object.entries(found.block.inputs ?? {}).flatMap(([name, { shadow }]) =>
      shadow ? [[name, { shadow: { ...shadow, id: undefined } }]] : [],
    ),
  );
  return {
    blocks,
    circuit,
    alone: { type, ...(fields ? { fields } : {}), ...(extraState ? { extraState } : {}), inputs } as State,
    id: found.block.id!,
    // The top of a program has no line of its own in C++, only what is in it.
    line: type === 'globals' ? found.block.inputs!['DO']!.block!.id! : found.line,
  };
}
