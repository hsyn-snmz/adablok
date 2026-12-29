import type { LiveState } from '@parts/art-types';

/** What a part does on the wall while light falls on it. The time is in seconds. */
type Life = (time: number) => LiveState;

const every = (time: number, length: number) => time % (2 * length) < length;
const swing = (time: number, length = 4) => (1 - Math.cos((2 * Math.PI * time) / length)) / 2;
const SEGMENTS = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];
const digits = (number: number) =>
  String(number % 10000)
    .padStart(4, '0')
    .split('')
    .map((digit) => SEGMENTS[Number(digit)]!);
const line = (text: string) => [...text.padEnd(16)].map((letter) => letter.charCodeAt(0));
/** Colours around the ring, turning. */
const rainbow = (time: number) =>
  Array.from({ length: 8 }, (_, index) => (index / 8 + time * 0.35) % 1).flatMap((hue) =>
    [0, 1 / 3, 2 / 3].map((shift) => {
      const away = Math.abs(((((hue - shift) % 1) + 1.5) % 1) - 0.5);
      return 0.5 * Math.max(0, Math.min(1, 2 - away * 6));
    }),
  );
const KEYS = ['1', '5', '9', 'D', '#', '0', '8', '4'];
const board: Life = (time) => ({ power: true, led13: Number(every(time, 0.6)) });

export const LIFE: Record<string, Life> = {
  uno: board,
  nano: board,
  mega: board,
  led: (time) => ({ brightness: 0.25 + 0.75 * swing(time, 2) }),
  rgb: (time) => ({ red: swing(time, 5), green: swing(time + 1.7, 5), blue: swing(time + 3.4, 5) }),
  'led-ring': (time) => ({ pixels: rainbow(time) }),
  lcd: (time) => ({ light: true, rows: [line('Adablok'), line('>'.repeat(Math.floor(time * 6) % 17))] }),
  digit: (time) => {
    const bits = SEGMENTS[Math.floor(time * 1.5) % 10]!;
    return { segments: Array.from({ length: 7 }, (_, bit) => (bits >> bit) & 1) };
  },
  tm1637: (time) => ({ level: 1, segments: digits(Math.floor(time * 10)) }),
  buzzer: (time) => ({ playing: time % 1 < 0.7 }),
  'active-buzzer': (time) => ({ playing: every(time, 0.4) }),
  button: (time) => ({ pressed: every(time, 0.6) }),
  switch: (time) => ({ on: every(time, 0.9) }),
  potentiometer: (time) => ({ turn: 100 * swing(time) }),
  joystick: (time) => ({ x: 50 + 50 * Math.sin(time * 2), y: 50 + 50 * Math.cos(time * 2) }),
  keypad: (time) => (time % 0.5 < 0.32 ? { pressed: [KEYS[Math.floor(time * 2) % KEYS.length]!] } : { pressed: [] }),
  bluetooth: (time) => ({ on: every(time, 0.3) }),
  hcsr04: () => ({ active: true }),
  dht11: () => ({ on: true }),
  ldr: (time) => ({ light: 100 * swing(time) }),
  'sound-sensor': (time) => ({ on: true, loud: every(time, 0.5) }),
  'line-sensor': (time) => ({ on: true, line: every(time, 0.8) }),
  ntc: (time) => ({ temperature: 25 + 60 * swing(time) }),
  lm35: (time) => ({ temperature: 25 + 60 * swing(time) }),
  'obstacle-sensor': (time) => ({ on: true, obstacle: every(time, 0.8) }),
  soil: (time) => ({ moisture: 100 * swing(time) }),
  pir: (time) => ({ on: true, moving: every(time, 1.2), seen: every(time, 1.2) }),
  tilt: (time) => ({ on: true, tilted: every(time, 1) }),
  water: (time) => ({ on: true, level: 100 * swing(time) }),
  'color-sensor': (time) => ({ on: true, card: Math.floor(time) % 4 }),
  rain: (time) => ({ on: true, wet: 100 * swing(time, 6) }),
  servo: (time) => ({ angle: 180 * swing(time) }),
  stepper: (time) => ({
    angle: time * 60,
    coils: [0, 1, 2, 3].map((coil) => Number(Math.floor(time * 8) % 4 === coil)),
  }),
  l298n: () => ({ on: true }),
  motor: (time) => ({ angle: time * 700, speed: 80 }),
  'gear-motor': (time) => ({ angle: time * 220, speed: 80 }),
  relay: (time) => ({ powered: true, on: every(time, 0.8) }),
  'water-pump': (time) => ({ on: true, flow: time * 60 }),
};

export type WallGroup = 'board' | 'input' | 'sensor' | 'output' | 'motion';
/** Large and small ones take turns, so that every row has a skyline of its own. */
export const WALL: [part: string, group: WallGroup][] = [
  ['led', 'output'],
  ['joystick', 'input'],
  ['uno', 'board'],
  ['ldr', 'sensor'],
  ['servo', 'motion'],
  ['buzzer', 'output'],
  ['hcsr04', 'sensor'],
  ['rgb', 'output'],
  ['led-ring', 'output'],
  ['keypad', 'input'],
  ['button', 'input'],
  ['lcd', 'output'],
  ['potentiometer', 'input'],
  ['water-pump', 'motion'],
  ['ntc', 'sensor'],
  ['digit', 'output'],
  ['stepper', 'motion'],
  ['switch', 'input'],
  ['sound-sensor', 'sensor'],
  ['nano', 'board'],
  ['lm35', 'sensor'],
  ['l298n', 'motion'],
  ['tilt', 'sensor'],
  ['active-buzzer', 'output'],
  ['tm1637', 'output'],
  ['water', 'sensor'],
  ['gear-motor', 'motion'],
  ['resistor', 'board'],
  ['mega', 'board'],
  ['bluetooth', 'input'],
  ['rain', 'sensor'],
  ['relay', 'motion'],
  ['pir', 'sensor'],
  ['motor', 'motion'],
  ['soil', 'sensor'],
  ['color-sensor', 'sensor'],
  ['battery', 'motion'],
  ['breadboard', 'board'],
  ['obstacle-sensor', 'sensor'],
  ['dht11', 'sensor'],
  ['line-sensor', 'sensor'],
  ['supply-5v', 'motion'],
];
