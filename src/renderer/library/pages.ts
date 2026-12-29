import type { LiveState } from '@parts/art-types';
import { endPosition, type Point } from '@shared/circuit/geometry';
import { waits } from '@parts/waiting';
import { newPart } from '@shared/circuit/new-project';
import { allWirePoints } from '@shared/circuit/routes';
import type { Circuit } from '@shared/project-schema';
import { EXAMPLES } from '../home/examples';

export type GroupId = 'start' | 'basic' | 'input' | 'sensor' | 'output' | 'motion';
export const GROUP_COLORS: Record<GroupId, string> = {
  start: '#0b66e4',
  basic: '#0e7e89',
  input: '#7a3fc4',
  sensor: '#0f8a4c',
  output: '#b0246f',
  motion: '#c84b05',
};

type States = Record<string, LiveState>;
/** Wires with moving dots; a minus in front turns the direction. */
type Flow = string[];

export interface Scene {
  /** Seconds until the next scene. */
  time: number;
  /** Another section of the picture than the one of the page. */
  view?: View;
  states?: (time: number) => States;
  current?: Flow | ((time: number) => Flow);
  /** Information instead of power. */
  signal?: Flow | ((time: number) => Flow);
  /** Another circuit than the one of the page. */
  circuit?: string;
  props?: Record<string, Record<string, string | number>>;
  /** Only these parts and wires are there. */
  only?: string[];
  /** This part is plugged in the wrong way round. */
  mirrored?: string;
  /** Legs with a pulsing ring, as `part.pin`. */
  rings?: string[];
  /** The voltmeter: places of its ends, as `part.pin`, and what it shows. */
  probes?: { red: string; black: string; text: string | ((time: number) => string) };
  /** Two rulers instead of a circuit: a number above what is worked out of it. */
  rulers?: Rulers;
  /** Distance in cm of the thing in front of the ultrasonic sensor. */
  echo?: (time: number) => number;
}
export interface Rulers {
  /** Numbers at the beginning and at the end of the upper ruler. */
  from: number;
  to: number;
  value: (time: number) => number;
  /** Works the result out below the rulers, line by line. */
  steps?: boolean;
  /** Unit of the upper ruler. */
  unit?: string;
  /** End, unit and decimals of the lower ruler; 100 % when it is missing. */
  result?: { to: number; unit: string; digits: number };
}
export type View = [x: number, y: number, width: number, height: number];
export interface PageDef {
  id: string;
  group: GroupId;
  /** Part on the card; pages about a subject have a picture in `card-pictures.tsx` instead. */
  picture?: string;
  /** Smallest project with the part, shown before the other one. */
  first?: string;
  /** Ready project that shows the part at work, also the circuit of the pictures. */
  example?: string;
  /** A second project whose program is shown below the first one. */
  more?: string;
  /** The steps are a calculation and not a circuit. */
  calculation?: boolean;
  circuit?: string;
  view: View;
  /** Labels beside legs. */
  tags?: [end: string, text: string, dx: number, dy: number][];
  scenes: Scene[] | 'holes';
}

// --- Circuits -------------------------------------------------------------------------------------------------------

const wire = (id: string, from: string, to: string, color: string) => {
  const [a, b] = [from, to].map((end) => {
    const [part, pin] = end.split('.') as [string, string];
    return { part, pin };
  });
  return { id, from: a!, to: b!, color };
};
/** A lamp on a battery, to show electricity without a board. */
const lamp = (turned = false): Circuit => ({
  parts: [
    newPart('battery', 20, 460, 'bat'),
    newPart('switch', 270, 460, 'key'),
    { ...newPart('resistor', 390, 150, 'r'), props: { ohms: 1000 } },
    newPart('led', 420, 460, 'lamp'),
  ],
  wires: [
    wire('w0', turned ? 'bat.minus' : 'bat.plus', 'key.left', turned ? '#343A46' : '#D9362B'),
    wire('w1', 'key.common', 'r.a', '#C84B05'),
    wire('w2', 'r.b', 'lamp.anode', '#C84B05'),
    wire('w3', 'lamp.cathode', turned ? 'bat.plus' : 'bat.minus', turned ? '#D9362B' : '#343A46'),
  ],
});
/** An LED at pin 13 of a Nano that is plugged into the breadboard. */
const nano: Circuit = {
  parts: [
    newPart('breadboard', 0, 0, 'bb'),
    newPart('nano', 35, 272, 'nano1'),
    newPart('resistor', 375, 292, 'r'),
    newPart('led', 475, 272, 'lamp'),
  ],
  wires: [
    wire('w0', 'bb.a1', 'bb.a25', '#C84B05'),
    wire('w1', 'bb.a18', 'bb.bottom-15', '#343A46'),
    wire('w2', 'bb.a14', 'bb.bottom-12', '#343A46'),
  ],
};
/** An LED at pin 22 of a Mega. */
const mega: Circuit = {
  parts: [
    newPart('breadboard', 0, 0, 'bb'),
    newPart('mega', 7, 479, 'mega1'),
    newPart('resistor', 375, 292, 'r'),
    newPart('led', 475, 272, 'lamp'),
  ],
  wires: [
    wire('w0', 'mega1.22', 'bb.a25', '#C84B05'),
    wire('w1', 'bb.a18', 'bb.bottom-15', '#343A46'),
    wire('w2', 'mega1.GND1', 'bb.bottom-10', '#343A46'),
  ],
};
const OWN: Record<string, Circuit> = { lamp: lamp(), lampTurned: lamp(true), nano, mega };

/** Ways of the wires. In the lamp circuit they are laid by hand, so that the loop is easy to follow. */
export function wirePathsOf(name: string): ReadonlyMap<string, Point[]> {
  const circuit = circuitOf(name);
  if (!name.startsWith('lamp')) return allWirePoints(circuit);
  const bends: Record<string, (from: Point, to: Point) => Point[]> = {
    w0: (from, to) => [
      { x: from.x, y: 492 },
      { x: to.x, y: 492 },
    ],
    w1: (from, to) => [
      { x: from.x, y: 492 },
      { x: 345, y: 492 },
      { x: 345, y: to.y },
    ],
    w2: (from, to) => [
      { x: 525, y: from.y },
      { x: 525, y: 492 },
      { x: to.x, y: 492 },
    ],
    w3: (from, to) => [
      { x: from.x, y: 522 },
      { x: to.x, y: 522 },
    ],
  };
  return new Map(
    circuit.wires.map(({ id, from, to }) => {
      const [start, end] = [endPosition(circuit, from)!, endPosition(circuit, to)!];
      return [id, [start, ...bends[id]!(start, end), end]];
    }),
  );
}
export const circuitOf = (id: string): Circuit => OWN[id] ?? EXAMPLES.find((example) => example.id === id)!.project;

// --- Movements ------------------------------------------------------------------------------------------------------

const lit = (brightness = 1): LiveState => ({ brightness });
const DARK = lit(0);
/** Goes from 0 to 1 and back again. */
const swing = (time: number, seconds = 4) => (1 - Math.cos((time / seconds) * 2 * Math.PI)) / 2;
const every = (time: number, seconds: number) => Math.floor(time / seconds) % 2 === 0;
const mix = (from: number, to: number, share: number) => from + (to - from) * Math.min(1, Math.max(0, share));
const turning = (time: number, speed = 80): LiveState => ({
  speed,
  angle: (((time * speed * 3.6) % 360) + 360) % 360,
});
const text = (...rows: string[]): LiveState => ({
  light: true,
  rows: rows.map((row) => [...row.padEnd(16)].map((letter) => letter.charCodeAt(0))),
});
/** Lights a to g of the digits 0 to 9. */
const DIGITS = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];
const bars = (digit: number): LiveState => ({
  segments: Array.from({ length: 7 }, (_, bit) => (DIGITS[digit]! >> bit) & 1),
});
const number = (value: number): LiveState => ({
  level: 1,
  segments: [...String(value).padStart(4)].map((digit) => (digit === ' ' ? 0 : DIGITS[Number(digit)]!)),
});

// --- Pages ----------------------------------------------------------------------------------------------------------

/** The lower half of the breadboard and the top of the board. */
const BOARD: View = [10, 96, 640, 470];
/** The board alone. */
const UNO: View = [-60, 430, 660, 520];
const LED_LOOP = ['w2', 'w0', '-w1'];
const DRIVE = ['w2', 'w0', '-w1', '-w3'];
const DRIVE_BACK = ['w2', '-w0', 'w1', '-w3'];
const LAMP_LOOP = ['w0', 'w1', 'w2', 'w3'];

/** Strength of red (0), green (1) or blue (2) in a colour of the rainbow; the colours repeat after 1. */
const hue = (place: number, color: number) => {
  const away = Math.abs(((place - color / 3 + 0.5) % 1) - 0.5) * 6;
  return Math.min(1, Math.max(0, 2 - away));
};
/** The stepper motor after turning this far. The lights change slower than on the real one so that they can be seen. */
const stepping = (angle: number, end = Infinity): LiveState => {
  const place = Math.floor(angle >= end ? 0 : angle / 1.2) % 4;
  return { angle, on: true, coils: [0, 1, 2, 3].map((coil) => Number(coil === place || coil === (place + 1) % 4)) };
};
const STEPS = { to: 2048, unit: '', digits: 0 };
const VOLTS = { to: 5, unit: 'V', digits: 2 };
const DEGREES = { to: 500, unit: '°C', digits: 1 };

/** From easy to difficult. Every part has a page with its own id. */
export const PAGES: readonly PageDef[] = [
  {
    id: 'uno',
    group: 'start',
    picture: 'uno',
    example: 'led',
    view: [-60, 130, 740, 790],
    scenes: [
      { time: 6, view: UNO, only: ['uno1'], rings: ['uno1.5V', 'uno1.GND2'] },
      { time: 7, view: UNO, only: ['uno1'], rings: ['uno1.13', 'uno1.8', 'uno1.A0'] },
      {
        time: 9,
        states: (time) => ({ led1: lit(Number(every(time, 1))), uno1: { led13: Number(every(time, 1)) } }),
        current: (time) => (every(time, 1) ? LED_LOOP : []),
      },
    ],
  },
  {
    id: 'electricity',
    group: 'start',
    circuit: 'lamp',
    view: [-60, 60, 600, 500],
    scenes: [
      { time: 6, states: () => ({ key: { on: false } }) },
      { time: 9, states: () => ({ key: { on: true }, lamp: lit() }), current: LAMP_LOOP },
      {
        time: 9,
        states: (time) => ({ key: { on: every(time, 1.5) }, lamp: lit(Number(every(time, 1.5))) }),
        current: (time) => (every(time, 1.5) ? LAMP_LOOP : []),
      },
    ],
  },
  {
    id: 'polarity',
    group: 'start',
    circuit: 'lamp',
    view: [-60, 60, 600, 500],
    tags: [
      ['bat.minus', '−', -26, -20],
      ['bat.plus', '+', 26, -20],
    ],
    scenes: [
      { time: 8, states: () => ({ key: { on: true }, lamp: lit() }), current: LAMP_LOOP },
      { time: 8, circuit: 'lampTurned', states: () => ({ key: { on: true }, lamp: DARK }) },
      {
        time: 7,
        circuit: 'led',
        view: UNO,
        only: ['uno1'],
        rings: ['uno1.5V', 'uno1.GND1', 'uno1.GND2', 'uno1.GND3'],
      },
    ],
  },
  {
    id: 'voltmeter',
    group: 'start',
    circuit: 'lamp',
    view: [-60, 60, 600, 500],
    scenes: [
      {
        time: 8,
        states: () => ({ key: { on: true }, lamp: lit() }),
        current: LAMP_LOOP,
        probes: { red: 'bat.plus', black: 'bat.minus', text: '9.0 V' },
      },
      {
        time: 8,
        states: () => ({ key: { on: true }, lamp: lit() }),
        current: LAMP_LOOP,
        probes: { red: 'lamp.anode', black: 'lamp.cathode', text: '2.0 V' },
      },
      {
        time: 8,
        states: () => ({ key: { on: true }, lamp: lit() }),
        current: LAMP_LOOP,
        probes: { red: 'r.a', black: 'r.b', text: '7.0 V' },
      },
    ],
  },
  {
    id: 'breadboard',
    group: 'start',
    picture: 'breadboard',
    example: 'led',
    view: [-14, -14, 680, 446],
    scenes: 'holes',
  },
  {
    id: 'pins',
    group: 'start',
    example: 'brightness',
    view: [-60, 440, 740, 480],
    scenes: [
      {
        time: 7,
        only: ['uno1'],
        rings: Array.from({ length: 14 }, (_, pin) => `uno1.${pin}`),
      },
      { time: 7, only: ['uno1'], rings: ['uno1.A0', 'uno1.A1', 'uno1.A2', 'uno1.A3', 'uno1.A4', 'uno1.A5'] },
      { time: 7, only: ['uno1'], rings: ['uno1.5V', 'uno1.3V3', 'uno1.GND1', 'uno1.GND2', 'uno1.GND3'] },
      { time: 7, only: ['uno1'], rings: ['uno1.3', 'uno1.5', 'uno1.6', 'uno1.9', 'uno1.10', 'uno1.11'] },
    ],
  },
  {
    id: 'nano',
    group: 'start',
    picture: 'nano',
    circuit: 'nano',
    view: [-24, 60, 690, 352],
    scenes: [
      { time: 8, only: ['bb', 'nano1'], rings: ['nano1.13', 'nano1.12'] },
      { time: 7, only: ['bb', 'nano1'], rings: ['nano1.A6', 'nano1.A7'] },
      {
        time: 9,
        states: (time) => ({ lamp: lit(Number(every(time, 1))), nano1: { led13: Number(every(time, 1)) } }),
        current: (time) => (every(time, 1) ? ['w0', 'w1', '-w2'] : []),
      },
    ],
  },
  {
    id: 'mega',
    group: 'start',
    picture: 'mega',
    circuit: 'mega',
    view: [-60, 230, 900, 700],
    scenes: [
      { time: 8, only: ['mega1'], rings: ['mega1.13', 'mega1.0', 'mega1.A0', 'mega1.A5'] },
      { time: 8, only: ['mega1'], rings: ['mega1.14', 'mega1.21', 'mega1.22', 'mega1.53', 'mega1.A8', 'mega1.A15'] },
      {
        time: 9,
        states: (time) => ({ lamp: lit(Number(every(time, 1))), mega1: { led13: 0 } }),
        current: (time) => (every(time, 1) ? ['w0', 'w1', '-w2'] : []),
      },
    ],
  },
  {
    id: 'signals',
    group: 'start',
    example: 'brightness',
    view: BOARD,
    scenes: [
      {
        time: 8,
        circuit: 'button',
        states: (time) => {
          const down = every(time, 1.6);
          return { button1: { pressed: down }, led1: lit(Number(down)) };
        },
        signal: (time) => (every(time, 1.6) ? ['-w3'] : []),
      },
      {
        time: 9,
        states: (time) => ({ pot1: { turn: 100 * swing(time) }, led1: lit(swing(time)) }),
        signal: ['-w5'],
      },
    ],
  },
  {
    id: 'levels',
    group: 'start',
    example: 'button',
    view: [-60, 40, 710, 530],
    scenes: [
      {
        time: 8,
        circuit: 'led',
        states: () => ({ led1: lit() }),
        current: LED_LOOP,
        probes: { red: 'uno1.13', black: 'uno1.GND1', text: '4.8 V' },
      },
      { time: 7, circuit: 'led', probes: { red: 'uno1.13', black: 'uno1.GND1', text: '0.0 V' } },
      {
        time: 9,
        states: (time) => ({ button1: { pressed: every(time, 2.2) }, led1: lit(Number(every(time, 2.2))) }),
        current: (time) => (every(time, 2.2) ? LED_LOOP : []),
        probes: { red: 'uno1.2', black: 'uno1.GND1', text: (time) => (every(time, 2.2) ? '0.0 V' : '5.0 V') },
      },
      {
        time: 9,
        circuit: 'relay',
        view: [-60, -40, 1140, 640],
        props: { rel: { active: 'LOW' } },
        states: () => ({ rel: { powered: true, on: true }, led1: lit() }),
        current: ['w5', 'w6', '-w7'],
        probes: { red: 'uno1.4', black: 'uno1.GND1', text: '0.0 V' },
      },
    ],
  },
  {
    id: 'firstCircuit',
    group: 'start',
    example: 'led',
    view: BOARD,
    scenes: [
      { time: 6, only: ['breadboard1', 'uno1', 'led1'] },
      { time: 6, only: ['breadboard1', 'uno1', 'led1', 'r1'] },
      { time: 6, only: ['breadboard1', 'uno1', 'led1', 'r1', 'w0', 'w1'] },
      { time: 6, only: ['breadboard1', 'uno1', 'led1', 'r1', 'w0', 'w1', 'w2'] },
      { time: 8, states: () => ({ led1: lit() }), current: LED_LOOP },
    ],
  },
  {
    id: 'percent',
    group: 'start',
    example: 'knobPercent',
    more: 'percent',
    calculation: true,
    view: BOARD,
    scenes: [
      { time: 9, rulers: { from: 0, to: 1023, value: (time) => 1023 * swing(time, 9) } },
      { time: 9, rulers: { from: 0, to: 1023, value: () => 512, steps: true } },
      { time: 9, rulers: { from: 993, to: 304, value: (time) => mix(993, 304, swing(time, 9)) } },
      { time: 12, rulers: { from: 993, to: 304, value: () => 476, steps: true } },
    ],
  },
  {
    id: 'degrees',
    group: 'start',
    example: 'lm35',
    calculation: true,
    view: BOARD,
    scenes: [
      { time: 9, rulers: { from: 0, to: 1023, value: (time) => 1023 * swing(time, 9), result: VOLTS } },
      { time: 9, rulers: { from: 0, to: 1023, value: () => 51, steps: true, result: VOLTS } },
      {
        time: 9,
        rulers: { from: 0, to: 1, unit: 'V', value: () => 0.25, steps: true, result: { ...DEGREES, to: 100 } },
      },
      { time: 9, rulers: { from: 0, to: 1023, value: () => 51, steps: true, result: DEGREES } },
    ],
  },
  {
    id: 'steps',
    group: 'start',
    example: 'quarterTurn',
    calculation: true,
    view: BOARD,
    scenes: [
      { time: 9, rulers: { from: 0, to: 360, unit: '°', value: (time) => 360 * swing(time, 9), result: STEPS } },
      { time: 9, rulers: { from: 0, to: 360, unit: '°', value: () => 90, steps: true, result: STEPS } },
      { time: 9, rulers: { from: 0, to: 360, unit: '°', value: () => 180, steps: true, result: STEPS } },
    ],
  },
  {
    id: 'led',
    group: 'basic',
    picture: 'led',
    example: 'led',
    view: [0, 140, 420, 400],
    tags: [
      ['led1.anode', '+', 32, -20],
      ['led1.cathode', '−', -32, -20],
    ],
    scenes: [
      { time: 5 },
      { time: 8, states: () => ({ led1: lit() }), current: LED_LOOP },
      { time: 7, mirrored: 'led1' },
    ],
  },
  {
    id: 'resistor',
    group: 'basic',
    picture: 'resistor',
    example: 'led',
    view: [0, 140, 420, 400],
    scenes: [
      { time: 7, states: () => ({ led1: lit() }), current: LED_LOOP },
      { time: 7, props: { r1: { ohms: 10000 } }, states: () => ({ led1: lit(0.18) }), current: LED_LOOP },
      { time: 7, only: ['breadboard1', 'uno1', 'led1', 'w0', 'w1', 'w2'] },
    ],
  },
  {
    id: 'button',
    group: 'basic',
    picture: 'button',
    example: 'button',
    view: BOARD,
    scenes: [
      { time: 5 },
      {
        time: 7,
        states: () => ({ button1: { pressed: true }, led1: lit() }),
        current: LED_LOOP,
        signal: ['w3', 'w4'],
      },
      {
        time: 8,
        states: (time) => ({ button1: { pressed: every(time, 1) }, led1: lit(Number(every(time, 1))) }),
        current: (time) => (every(time, 1) ? LED_LOOP : []),
      },
    ],
  },
  {
    id: 'switch',
    group: 'basic',
    picture: 'switch',
    example: 'switch',
    view: BOARD,
    scenes: [
      { time: 5, states: () => ({ switch1: { on: false } }) },
      {
        time: 8,
        states: () => ({ switch1: { on: true }, led1: lit() }),
        current: LED_LOOP,
        signal: ['w3', 'w4'],
      },
    ],
  },
  {
    id: 'potentiometer',
    group: 'input',
    picture: 'potentiometer',
    first: 'knobValue',
    example: 'brightness',
    view: BOARD,
    scenes: [
      { time: 6, states: () => ({ pot1: { turn: 0 } }), current: ['w3', '-w6'] },
      {
        time: 9,
        states: (time) => ({ pot1: { turn: 100 * swing(time) }, led1: lit(swing(time)) }),
        signal: ['-w5'],
      },
    ],
  },
  {
    id: 'joystick',
    group: 'input',
    picture: 'joystick',
    first: 'stickValue',
    example: 'joystick',
    view: [-60, -390, 920, 830],
    scenes: [
      { time: 5, states: () => ({ joy: { x: 50, y: 50 }, arm: { angle: 90 } }) },
      {
        time: 9,
        states: (time) => ({ joy: { x: 100 * swing(time), y: 50 }, arm: { angle: 180 * swing(time) } }),
        signal: ['-w5', 'w0'],
      },
      { time: 6, states: (time) => ({ joy: { x: 50, y: 50, pressed: every(time, 0.8) }, arm: { angle: 90 } }) },
    ],
  },
  {
    id: 'keypad',
    group: 'input',
    picture: 'keypad',
    first: 'keyName',
    example: 'codeLock',
    more: 'calculator',
    view: [-60, -180, 1390, 1100],
    scenes: [
      { time: 5, states: () => ({ lcd1: text('Arduino', '') }) },
      {
        time: 6,
        states: (time) => ({ pad: { pressed: every(time, 1.5) ? ['5'] : [] }, lcd1: text('Arduino', '') }),
        // Row 2 and column 2.
        signal: (time) => (every(time, 1.5) ? ['w5', '-w1'] : []),
      },
      {
        time: 9,
        states: (time) => {
          const typing = time < 4;
          return {
            pad: { pressed: typing && time % 1 < 0.6 ? [String(Math.floor(time) + 1)] : [] },
            lcd1: text('Arduino', typing ? '' : 'OK'),
            arm: { angle: 90 * mix(0, 1, time - 4) },
          };
        },
        signal: (time) => (time < 4 ? [] : ['w14']),
      },
    ],
  },
  {
    id: 'ir-receiver',
    group: 'input',
    picture: 'ir-receiver',
    example: 'remote',
    view: BOARD,
    scenes: [
      { time: 5 },
      {
        time: 6,
        states: (time) => ({ eye: { receiving: time < 1.5 }, led1: lit(Number(time > 0.8)) }),
        signal: (time) => (time < 1.5 ? ['-w4'] : []),
      },
      {
        time: 6,
        states: (time) => ({ eye: { receiving: time < 1.5 }, led1: lit(Number(time < 0.8)) }),
        signal: (time) => (time < 1.5 ? ['-w4'] : []),
      },
    ],
  },
  {
    id: 'bluetooth',
    group: 'input',
    picture: 'bluetooth',
    first: 'phoneRead',
    example: 'phoneLed',
    more: 'phoneCar',
    view: [10, -80, 640, 646],
    scenes: [
      { time: 5, states: () => ({ bt: { on: true } }) },
      {
        time: 6,
        states: (time) => ({ bt: { on: true }, led1: lit(Number(time > 1)) }),
        signal: (time) => (time < 1.8 ? ['-w5'] : []),
      },
      {
        time: 6,
        states: (time) => ({ bt: { on: true }, led1: lit(Number(time < 1)) }),
        signal: (time) => (time < 1.8 ? ['-w5'] : []),
      },
    ],
  },
  {
    id: 'ldr',
    group: 'sensor',
    picture: 'ldr',
    first: 'lightValue',
    example: 'night',
    view: BOARD,
    scenes: [
      { time: 6, states: () => ({ ldr1: { light: 95 } }), signal: ['-w5'] },
      {
        time: 9,
        states: (time) => ({
          ldr1: { light: mix(95, 3, time / 3) },
          led1: lit(Number(time > 2.2)),
        }),
        signal: ['-w5'],
      },
    ],
  },
  {
    id: 'ntc',
    group: 'sensor',
    picture: 'ntc',
    first: 'warmth',
    example: 'heat',
    view: BOARD,
    scenes: [
      { time: 6, states: () => ({ ntc1: { temperature: 24 } }), signal: ['-w7'] },
      {
        time: 9,
        states: (time) => {
          const temperature = mix(24, 55, time / 5);
          return { ntc1: { temperature }, led1: lit(Number(temperature > 30)), siren: { playing: temperature > 30 } };
        },
        signal: ['-w7'],
      },
    ],
  },
  {
    id: 'lm35',
    group: 'sensor',
    picture: 'lm35',
    first: 'lm35Value',
    example: 'lm35',
    view: [-60, 0, 1390, 960],
    scenes: [
      {
        time: 6,
        states: () => ({ heat1: { temperature: 25, on: true }, lcd1: text('Arduino', '24.93 C') }),
        signal: ['-w3'],
      },
      {
        time: 9,
        states: (time) => {
          const reading = 51 + 4 * Math.min(5, Math.floor(time / 1.5));
          const degrees = (reading * 500) / 1023;
          return {
            heat1: { temperature: degrees, on: true },
            lcd1: text('Arduino', `${degrees.toFixed(2)} C`),
          };
        },
        signal: ['-w3', 'w7', 'w8'],
      },
    ],
  },
  {
    id: 'dht11',
    group: 'sensor',
    picture: 'dht11',
    first: 'roomWarmth',
    example: 'thermometer',
    view: [-60, 0, 1390, 960],
    scenes: [
      { time: 6, states: () => ({ dht1: { on: true }, lcd1: text('24', '45') }), signal: ['-w3'] },
      {
        time: 9,
        states: (time) => ({
          dht1: { on: true },
          lcd1: text(
            String(24 + Math.min(4, Math.floor(time / 2))),
            String(45 + 3 * Math.min(4, Math.floor(time / 2))),
          ),
        }),
        signal: ['-w3', 'w7', 'w8'],
      },
    ],
  },
  {
    id: 'hcsr04',
    group: 'sensor',
    picture: 'hcsr04',
    first: 'howFar',
    example: 'parking',
    view: [20, -230, 680, 780],
    scenes: [
      { time: 8, states: () => ({ eye: { active: true } }), echo: () => 40, signal: ['w5', '-w6'] },
      {
        time: 9,
        states: (time) => ({
          eye: { active: true },
          buzzer1: { playing: time % mix(1.2, 0.25, time / 7) < 0.12 },
        }),
        echo: (time) => mix(50, 8, time / 7),
        signal: ['-w6', 'w3'],
      },
    ],
  },
  {
    id: 'line-sensor',
    group: 'sensor',
    picture: 'line-sensor',
    example: 'line',
    view: [10, 10, 640, 560],
    scenes: [
      { time: 6, states: () => ({ eye: { line: false } }) },
      { time: 6, states: () => ({ eye: { line: true, on: true }, siren: { playing: true } }), signal: ['-w6', 'w3'] },
      {
        time: 8,
        states: (time) => {
          const line = every(time, 1.3);
          return { eye: { line, on: line }, siren: { playing: line } };
        },
        signal: (time) => (every(time, 1.3) ? ['-w6', 'w3'] : []),
      },
    ],
  },
  {
    id: 'obstacle-sensor',
    group: 'sensor',
    picture: 'obstacle-sensor',
    first: 'obstacleValue',
    example: 'passing',
    view: [10, 0, 640, 570],
    scenes: [
      { time: 6, states: () => ({ eye: { obstacle: false, on: true } }) },
      { time: 6, states: () => ({ eye: { obstacle: true, on: true } }), signal: ['-w4'] },
    ],
  },
  {
    id: 'pir',
    group: 'sensor',
    picture: 'pir',
    example: 'motionLamp',
    view: [10, 0, 640, 570],
    scenes: [
      { time: 6, states: () => ({ eye: { on: true }, led1: DARK }) },
      {
        time: 9,
        states: (time) => ({ eye: { on: true, moving: time < 2, seen: time < 6 }, led1: lit(Number(time < 6)) }),
        signal: (time) => (time < 6 ? ['-w5'] : []),
      },
    ],
  },
  {
    id: 'tilt',
    group: 'sensor',
    picture: 'tilt',
    first: 'tiltValue',
    example: 'treasure',
    view: [10, -20, 640, 590],
    scenes: [
      { time: 5, states: () => ({ box: { tilted: false } }) },
      {
        time: 7,
        states: (time) => ({ box: { tilted: true, on: true }, buzzer1: { playing: every(time, 0.45) } }),
        signal: ['-w6', 'w3'],
      },
    ],
  },
  {
    id: 'color-sensor',
    group: 'sensor',
    picture: 'color-sensor',
    first: 'redValue',
    example: 'colorLamp',
    view: [10, -40, 700, 610],
    scenes: [
      { time: 5, states: () => ({ eye: { card: 0, on: true } }) },
      {
        time: 12,
        states: (time) => {
          const card = 1 + (Math.floor(time / 3) % 4);
          const [red, green, blue] = [
            [1, 0, 0],
            [1, 0.8, 0],
            [0, 1, 0],
            [0, 0, 1],
          ][card - 1]!;
          return { eye: { card, on: true }, rgb1: { red, green, blue } };
        },
        signal: ['-w8', '-w9'],
      },
    ],
  },
  {
    id: 'sound-sensor',
    group: 'sensor',
    picture: 'sound-sensor',
    first: 'soundLamp',
    example: 'clap',
    view: [10, -40, 640, 610],
    scenes: [
      { time: 5, states: () => ({ ear: { on: true } }) },
      {
        time: 6,
        states: (time) => ({ ear: { on: true, loud: time < 0.7 }, led1: lit() }),
        signal: (time) => (time < 1.2 ? ['-w6'] : []),
        current: LED_LOOP,
      },
      {
        time: 6,
        states: (time) => ({ ear: { on: true, loud: time < 0.7 }, led1: DARK }),
        signal: (time) => (time < 1.2 ? ['-w6'] : []),
      },
    ],
  },
  {
    id: 'soil',
    group: 'sensor',
    picture: 'soil',
    first: 'soilValue',
    example: 'plant',
    view: [40, 60, 860, 540],
    scenes: [
      { time: 6, states: () => ({ soil1: { moisture: 90 } }), signal: ['-w5'] },
      {
        time: 9,
        states: (time) => ({ soil1: { moisture: mix(90, 5, time / 4) }, led1: lit(Number(time > 2.8)) }),
        signal: ['-w5'],
      },
    ],
  },
  {
    id: 'rain',
    group: 'sensor',
    picture: 'rain',
    first: 'rainValue',
    example: 'rainWindow',
    view: [330, 30, 1000, 580],
    scenes: [
      { time: 6, states: () => ({ rain1: { wet: 0 }, arm: { angle: 90 } }), signal: ['-w4'] },
      {
        time: 9,
        states: (time) => ({
          rain1: { wet: mix(0, 95, time / 5), on: time > 2.6 },
          arm: { angle: mix(90, 0, (time - 3.8) / 0.6) },
        }),
        signal: ['-w4', 'w7'],
      },
    ],
  },
  {
    id: 'water',
    group: 'sensor',
    picture: 'water',
    first: 'waterValue',
    example: 'flood',
    view: [150, 60, 750, 540],
    scenes: [
      { time: 6, states: () => ({ water1: { level: 0, on: true } }) },
      {
        time: 9,
        states: (time) => ({
          water1: { level: mix(0, 85, time / 5), on: true },
          siren: { playing: time > 2 },
        }),
        signal: (time) => (time > 0.5 ? ['-w5'] : []),
      },
    ],
  },
  {
    id: 'rgb',
    group: 'output',
    picture: 'rgb',
    first: 'twoColors',
    example: 'colors',
    view: BOARD,
    scenes: [
      {
        time: 7.5,
        states: (time) => {
          const color = Math.floor(time / 2.5);
          return { rgb1: { red: Number(color === 0), green: Number(color === 1), blue: Number(color === 2) } };
        },
        current: (time) => [['w2', 'w3', 'w4'][Math.min(2, Math.floor(time / 2.5))]!, 'w0', '-w1'],
      },
      {
        time: 9,
        states: (time) => {
          const mixes = [
            [1, 0.55, 0],
            [1, 0, 1],
            [0, 1, 1],
          ] as const;
          const [red, green, blue] = mixes[Math.min(2, Math.floor(time / 3))]!;
          return { rgb1: { red, green, blue } };
        },
        current: (time) => [
          ...[
            ['w2', 'w3'],
            ['w2', 'w4'],
            ['w3', 'w4'],
          ][Math.min(2, Math.floor(time / 3))]!,
          'w0',
          '-w1',
        ],
      },
    ],
  },
  {
    id: 'buzzer',
    group: 'output',
    picture: 'buzzer',
    first: 'beep',
    example: 'melody',
    view: BOARD,
    scenes: [{ time: 5 }, { time: 8, states: (time) => ({ buzzer1: { playing: time % 0.6 < 0.45 } }), signal: ['w2'] }],
  },
  {
    id: 'active-buzzer',
    group: 'output',
    picture: 'active-buzzer',
    first: 'siren',
    example: 'alarm',
    view: BOARD,
    scenes: [
      { time: 6, states: () => ({ siren: { playing: true } }), current: ['w4', 'w3', '-w1'] },
      {
        time: 8,
        states: (time) => ({ siren: { playing: every(time, 0.5) }, led1: lit(Number(every(time, 0.5))) }),
      },
    ],
  },
  {
    id: 'lcd',
    group: 'output',
    picture: 'lcd',
    first: 'greeting',
    example: 'hello',
    view: [-60, -30, 1310, 560],
    scenes: [
      { time: 5, states: () => ({ lcd1: text('') }) },
      { time: 6, states: () => ({ lcd1: text('Arduino') }), signal: ['w2', 'w3'] },
      { time: 8, states: (time) => ({ lcd1: text('Arduino', String(Math.floor(time))) }), signal: ['w2', 'w3'] },
    ],
  },
  {
    id: 'digit',
    group: 'output',
    picture: 'digit',
    example: 'countdown',
    view: [-60, -60, 900, 520],
    scenes: [
      { time: 6, states: () => ({ digit1: bars(1) }), current: ['w3', 'w4', 'w0', '-w1'] },
      { time: 10, states: (time) => ({ digit1: bars(9 - Math.min(9, Math.floor(time))) }) },
    ],
  },
  {
    id: 'led-ring',
    group: 'output',
    picture: 'led-ring',
    first: 'ringColors',
    example: 'rainbow',
    view: [380, 90, 660, 470],
    scenes: [
      {
        time: 6,
        states: (time) => ({
          ring1: { pixels: Array.from({ length: 24 }, (_, n) => Number(n % 3 === 1 && n / 3 < time * 2) * 0.3) },
        }),
        signal: (time) => (time < 4 ? ['w4'] : []),
      },
      {
        time: 9,
        states: (time) => ({
          ring1: { pixels: Array.from({ length: 24 }, (_, n) => 0.3 * hue(Math.floor(n / 3) / 8 + time / 4, n % 3)) },
        }),
        signal: ['w4'],
      },
    ],
  },
  {
    id: 'tm1637',
    group: 'output',
    picture: 'tm1637',
    first: 'showNumber',
    example: 'counter',
    view: [10, 90, 1030, 480],
    scenes: [
      { time: 5, states: () => ({ show: number(0) }) },
      {
        time: 9,
        states: (time) => ({ button1: { pressed: time % 1.5 < 0.4 }, show: number(Math.floor(time / 1.5) + 1) }),
        signal: ['w0', 'w1'],
      },
    ],
  },
  {
    id: 'servo',
    group: 'motion',
    picture: 'servo',
    first: 'servoTurn',
    example: 'barrier',
    view: [180, 60, 800, 540],
    scenes: [
      { time: 5, states: () => ({ arm: { angle: 0 } }) },
      { time: 6, states: (time) => ({ arm: { angle: mix(0, 90, time) } }), signal: ['w8'] },
      { time: 9, states: (time) => ({ arm: { angle: 180 * swing(time, 6) } }), signal: ['w8'] },
    ],
  },
  {
    id: 'motor',
    group: 'motion',
    picture: 'motor',
    first: 'motorTurn',
    example: 'fan',
    view: [560, -280, 660, 780],
    scenes: [
      { time: 7, states: (time) => ({ drv: { on: true }, fan1: turning(time) }), current: DRIVE },
      { time: 7, states: (time) => ({ drv: { on: true }, fan1: turning(time, -80) }), current: DRIVE_BACK },
      {
        time: 9,
        states: (time) => ({ drv: { on: true }, fan1: { ...turning(time, 25), speed: 25 } }),
        current: DRIVE,
      },
    ],
  },
  {
    id: 'gear-motor',
    group: 'motion',
    picture: 'gear-motor',
    first: 'wheelTurn',
    example: 'follower',
    view: [680, 100, 640, 860],
    scenes: [
      {
        time: 7,
        states: (time) => ({ drv: { on: true }, leftWheel: turning(time), rightWheel: turning(time) }),
        current: ['w2', '-w3', 'w4', '-w5', 'w6', '-w7'],
      },
      {
        time: 7,
        states: (time) => ({ drv: { on: true }, leftWheel: turning(0), rightWheel: turning(time) }),
        current: ['w4', '-w5', 'w6', '-w7'],
      },
      {
        time: 7,
        states: (time) => ({ drv: { on: true }, leftWheel: turning(time, -80), rightWheel: turning(time, -80) }),
        current: ['-w2', 'w3', '-w4', 'w5', 'w6', '-w7'],
      },
    ],
  },
  {
    id: 'l298n',
    group: 'motion',
    picture: 'l298n',
    first: 'motorTurn',
    example: 'fan',
    view: [560, -280, 660, 780],
    scenes: [
      { time: 7, states: () => ({ drv: { on: true } }), current: ['w2', '-w3'] },
      {
        time: 8,
        states: (time) => ({ drv: { on: true }, fan1: turning(time) }),
        current: DRIVE,
        signal: ['w5', 'w6'],
      },
      {
        time: 8,
        states: (time) => ({ drv: { on: true }, fan1: turning(time, -80) }),
        current: DRIVE_BACK,
        signal: ['w5', 'w7'],
      },
    ],
  },
  {
    id: 'relay',
    group: 'motion',
    picture: 'relay',
    example: 'relay',
    view: [60, -40, 1020, 640],
    scenes: [
      { time: 6, states: () => ({ rel: { powered: true, on: false } }) },
      {
        time: 8,
        states: () => ({ rel: { powered: true, on: true }, led1: lit() }),
        signal: ['w4'],
        current: ['w5', 'w6', '-w7'],
      },
    ],
  },
  {
    id: 'water-pump',
    group: 'motion',
    picture: 'water-pump',
    first: 'pumpTurn',
    example: 'watering',
    view: [650, -40, 800, 470],
    scenes: [
      { time: 6, states: () => ({ soil1: { moisture: 90 }, rel: { powered: true, on: false } }) },
      {
        time: 9,
        states: (time) => ({
          soil1: { moisture: 8 },
          rel: { powered: true, on: true },
          pump: { on: true, flow: (time * 90) % 24 },
        }),
        signal: ['w7'],
        current: ['w8', 'w9', 'w10'],
      },
    ],
  },
  {
    id: 'stepper',
    group: 'motion',
    picture: 'stepper',
    example: 'turntable',
    view: [560, -40, 660, 480],
    scenes: [
      { time: 8, states: (time) => ({ motor1: stepping(time * 2) }), signal: ['w1', 'w2', 'w3', 'w4'] },
      {
        time: 8,
        states: (time) => ({ motor1: stepping(Math.min(time, 3) * 30, 90) }),
        signal: (time) => (time < 3 ? ['w1', 'w2', 'w3', 'w4'] : []),
        current: ['w5', '-w7', '-w6'],
      },
    ],
  },
  {
    id: 'supply-5v',
    group: 'motion',
    picture: 'supply-5v',
    example: 'turntable',
    view: [560, -40, 660, 480],
    tags: [
      ['source.minus', '−', -28, -16],
      ['source.plus', '+', 28, -16],
    ],
    scenes: [
      { time: 6, view: [960, 70, 280, 290], only: ['source'], rings: ['source.minus', 'source.plus'] },
      {
        time: 8,
        states: (time) => ({ motor1: stepping(time * 30) }),
        current: ['w5', '-w7', '-w6'],
        signal: ['w1', 'w2', 'w3', 'w4'],
      },
    ],
  },
  {
    id: 'battery',
    group: 'motion',
    picture: 'battery',
    example: 'fan',
    view: [560, -280, 660, 780],
    tags: [
      ['bat.minus', '−', -28, -16],
      ['bat.plus', '+', 28, -16],
    ],
    scenes: [
      { time: 6, view: [880, 80, 400, 400], only: ['bat'], rings: ['bat.minus', 'bat.plus'] },
      { time: 8, states: (time) => ({ drv: { on: true }, fan1: turning(time) }), current: DRIVE },
    ],
  },
];

/** The pages in the lists; the others open only from a project that has the part. */
export const SHOWN_PAGES = PAGES.filter((page) => !waits(page.id));
export const pageOf = (id: string): PageDef | undefined => PAGES.find((page) => page.id === id);

/** Words explained in the glossary. */
export const WORDS = [
  ...['current', 'analog', 'block', 'output', 'circuit', 'digital', 'resistance', 'variable', 'loop', 'frequency'],
  ...['function', 'input', 'gnd', 'board', 'condition', 'shortCircuit', 'codeLibrary', 'pin', 'program', 'pwm'],
  ...['sensor', 'serial', 'simulation', 'volt', 'upload', 'fiveVolt', 'percent'],
];

/** Page about the subject of a block that belongs to no part. */
const BLOCK_PAGES: Record<string, string> = {
  digital_write: 'levels',
  digital_read: 'levels',
  level: 'levels',
  analog_write: 'signals',
  analog_read: 'signals',
  map: 'percent',
  constrain: 'percent',
  pin_mode: 'pins',
  is_pressed: 'button',
  switch_on: 'switch',
  tone: 'buzzer',
  tone_for: 'buzzer',
  tone_beat: 'buzzer',
  no_tone: 'buzzer',
};
export const pageOfBlock = (type: string, part?: string): string | undefined =>
  part && pageOf(part) ? part : BLOCK_PAGES[type];
