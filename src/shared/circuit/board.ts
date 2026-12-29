import { partDef } from '@parts/registry';
import type { Circuit, PartInstance, WireEnd } from '../project-schema';
import { HOLES_BY_ID } from './breadboard';
import { seatedLegs } from './geometry';

/** Boards that run a program. A project has exactly one of them. */
export const BOARD_TYPES = ['uno', 'nano', 'mega'] as const;
export const DEFAULT_BOARD = 'uno';

export const isBoard = (type: string): boolean => partDef(type).controller !== undefined;
export const boardOf = (circuit: Circuit): PartInstance | undefined => circuit.parts.find((part) => isBoard(part.type));
export const controllerOf = (type: string | undefined) => partDef(type ?? DEFAULT_BOARD).controller!;

/** Pins that a program can use, by name: `13` or `A0`. */
export const isProgramPin = (pin: string): boolean => /^A?\d+$/.test(pin);
/** Two pins of the Nano measure, but they cannot be switched or read as HIGH and LOW. */
export const onlyMeasures = (type: string | undefined, pin: string): boolean =>
  controllerOf(type).onlyMeasures?.includes(pin) ?? false;
const place = (pin: string) => (pin.startsWith('A') ? 1000 : 0) + Number(pin.replace('A', ''));
/** Sorts the names of pins: 0, 1, ... A0, A1, ... */
export const byPin = (a: string, b: string): number => place(a) - place(b);
/** Pins of a board that a program can use, in the order 0, 1, ... A0, A1, ... */
export function programPins(type: string | undefined): string[] {
  return partDef(type ?? DEFAULT_BOARD)
    .pins.map((pin) => pin.id)
    .filter(isProgramPin)
    .sort(byPin);
}
/** Names of pins for a message, in short: `2, 3, 18-21`. */
export function pinList(pins: readonly string[]): string {
  const runs: string[][] = [];
  for (const pin of pins) {
    const last = runs.at(-1)?.at(-1);
    const [letter, number] = pin.startsWith('A') ? ['A', Number(pin.slice(1))] : ['', Number(pin)];
    if (last === `${letter}${number - 1}`) runs.at(-1)!.push(pin);
    else runs.push([pin]);
  }
  return runs.map((run) => (run.length > 2 ? `${run[0]}–${run.at(-1)}` : run.join(', '))).join(', ');
}
/** The serial port of the board whose two pins these are, if there is one. */
export const serialAt = (type: string | undefined, rx: string | undefined, tx: string | undefined) =>
  controllerOf(type).serials?.find((port) => port.rx === rx && port.tx === tx);
export const hasPin = (type: string | undefined, pin: string): boolean =>
  partDef(type ?? DEFAULT_BOARD).pins.some((item) => item.id === pin);

/** Colour of the wire at every pin of the board, also when the board is plugged in and the wire is in a hole beside. */
export function boardWires(circuit: Circuit): Map<string, string> {
  const colors = new Map<string, string>();
  const board = boardOf(circuit);
  if (!board) return colors;
  const stripOf = (end: WireEnd) => {
    const strip = HOLES_BY_ID.get(end.pin)?.strip;
    return strip && `${end.part}|${strip}`;
  };
  const beside = new Map<string, string>();
  for (const [leg, hole] of seatedLegs(circuit))
    if (leg.startsWith(`${board.id}:`)) beside.set(stripOf(hole)!, leg.slice(board.id.length + 1));
  for (const wire of circuit.wires)
    for (const end of [wire.from, wire.to]) {
      const pin = end.part === board.id ? end.pin : beside.get(stripOf(end) ?? '');
      if (pin && !colors.has(pin)) colors.set(pin, wire.color);
    }
  return colors;
}
