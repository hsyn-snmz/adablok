import type { Kit, WireEndShape } from './kit';
import { roundHole, roundRect, write } from './kit';
import type { BoardColor } from './module';

/** Heights of a module that lies on the table: its circuit board and the middle of its pins. */
export const PCB_BOTTOM = 9;
export const PCB_TOP = 20;
const PIN_Y = 28;
/** Legs of small parts such as an LED. */
export const LEAD_Y = 24;

export const MODULE_PIN: WireEndShape = { kind: 'pin', y: PIN_Y };
export const LEAD: WireEndShape = { kind: 'pin', y: LEAD_Y };

const COLORS: Record<BoardColor, string> = { blue: '#1b57af', green: '#1a7c4d', red: '#b92d28', black: '#262c36' };

interface Place {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The same boards as `Pcb` of the drawings. */
export function pcb(
  kit: Kit,
  { x, y, width, height, color = 'blue', holes = [] }: Place & { color?: BoardColor; holes?: [number, number][] },
): void {
  const shape = roundRect(x, y, width, height, 7);
  for (const [cx, cz] of holes) shape.holes.push(roundHole(cx, cz, 7.5));
  kit.slab(shape, PCB_BOTTOM, PCB_TOP - PCB_BOTTOM, kit.paint(COLORS[color], 0.45), 0.8);
}

/** Straight pins in a black strip; the ends are at `y`. */
export function pinStrip(kit: Kit, { pins, y = 0, up = false }: { pins: number[]; y?: number; up?: boolean }): void {
  const first = pins[0]!;
  for (const x of pins) kit.box(x - 2.5, up ? y - 3 : y - 30, 5, 33, PIN_Y - 2.5, 5, kit.gold, { r: 0.5 });
  kit.box(first - 9, up ? y + 14 : y - 30, pins.at(-1)! - first + 18, 16, PCB_TOP - 1, 18, kit.black, { r: 1.5 });
}

export function pinNames(pen: CanvasRenderingContext2D, names: string[], pins: number[], y: number, color = '#fff') {
  names.forEach((name, index) => {
    pen.save();
    pen.translate(pins[index]! + 4, y);
    pen.rotate(-Math.PI / 2);
    pen.textAlign = 'left';
    write(pen, name, 0, 0, 11, color);
    pen.restore();
  });
}

export function chip(kit: Kit, { x, y, width, height, legs = 4 }: Place & { legs?: number }): void {
  const step = width / legs;
  for (let index = 0; index < legs; index++)
    kit.box(x + step * (index + 0.5) - 2.5, y - 5, 5, height + 10, PCB_TOP, 4, kit.metal, { r: 0.5 });
  kit.box(x, y, width, height, PCB_TOP + 1, 12, kit.black);
}

export function trimmer(kit: Kit, { x, y, size = 40 }: { x: number; y: number; size?: number }): void {
  kit.box(x, y, size, size, PCB_TOP, 34, kit.paint('#2f78d8', 0.4));
  const middle = size / 2;
  kit.cyl(x + middle, y + middle, size * 0.3, PCB_TOP + 34, 3, kit.gold);
  kit.box(x + middle - size * 0.2, y + middle - 1.5, size * 0.4, 3, PCB_TOP + 37, 0.6, kit.black, { r: 0.4 });
}

const LIGHTS = { red: '#ff2d1c', green: '#1fd35f', yellow: '#ffb300' };
/** A tiny light on a board; the result switches it. */
export function smallLight(
  kit: Kit,
  { x, y, color, ground = PCB_TOP }: { x: number; y: number; color: keyof typeof LIGHTS; ground?: number },
): (on: boolean | number) => void {
  const paint = kit.ownPaint('#ece6cf', 0.4);
  paint.emissive.set(LIGHTS[color]);
  paint.emissiveIntensity = 0;
  kit.box(x - 7, y - 4.5, 14, 9, ground, 3, kit.paint('#f3efe2'), { r: 0.5 });
  kit.box(x - 4.5, y - 4.5, 9, 9, ground, 6, paint, { r: 0.5 });
  const glow = kit.glow(x, ground + 9, y, 44);
  return (on) => {
    paint.emissiveIntensity = 1.6 * Number(on);
    glow(on ? LIGHTS[color] : null, 0.8 * Number(on));
  };
}

const TERMINAL_Y = PCB_TOP + 14;
export const SCREW: WireEndShape = { kind: 'screw', y: TERMINAL_Y };
/** Screw terminals; the wires go in where the pins are. */
export function terminal(
  kit: Kit,
  { pins, y, up = false, color = 'blue' }: { pins: number[]; y: number; up?: boolean; color?: 'blue' | 'green' },
): void {
  const half = (pins[1]! - pins[0]!) / 2;
  const x = pins[0]! - half;
  const top = up ? y - 2 : y - 46;
  const face = kit.paint(color === 'blue' ? '#2468bd' : '#2a9156', 0.45);
  kit.box(x, top, pins.at(-1)! - pins[0]! + 2 * half, 48, PCB_TOP, 62, face, { r: 2, bevel: 1.5 });
  for (const pin of pins) {
    const screw = top + (up ? 30 : 18);
    kit.cyl(pin, screw, 10, PCB_TOP + 60, 5, kit.metal);
    kit.box(pin - 8, screw - 1.5, 16, 3, PCB_TOP + 64.6, 1, kit.black, { r: 0.4 });
    kit.box(pin - 9, up ? top - 0.6 : top + 45, 18, 3.6, TERMINAL_Y - 9, 18, kit.paint('#12151a', 0.9), { r: 0.5 });
  }
}

/** The bent legs of a small part, from the pins to its body. `places` are their ends at the body. */
export function leads(kit: Kit, legs: [pin: number, body: number][], bend: number, end: number, y = LEAD_Y): void {
  for (const [pin, body] of legs)
    kit.tube(
      [
        [pin, y, 3],
        [pin, y, bend],
        [body, y, bend - 11],
        [body, y, end],
      ],
      2.4,
      kit.metal,
      16,
    );
}

/** The two cables of a battery, a pump or an adapter, from the body at `from` to the pins. */
export const CABLE: WireEndShape = { kind: 'cable', y: 6 };
export function cables(kit: Kit, from: [x: number, y: number][], z: number, pins: number[]): void {
  pins.forEach((pin, index) => {
    const [x, y] = from[index]!;
    kit.tube(
      [
        [x, y, z],
        [x, y * 0.8, z + 10],
        [(x + pin) / 2, 9, z * 0.55],
        [pin, 6, z * 0.3],
        [pin, 6, 0],
      ],
      4.6,
      index === 0 ? kit.paint('#23272e') : kit.paint('#d9362b'),
      28,
    );
  });
}
