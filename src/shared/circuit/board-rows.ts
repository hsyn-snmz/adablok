import { partDef } from '@parts/registry';
import type { Circuit } from '../project-schema';
import { boardWires, isProgramPin } from './board';
import { boardNet, buildNetlist, targetsOf, type PinTarget } from './netlist';

/** Colour of a pin whose part sits beside it on the breadboard, without a wire. */
const NO_WIRE = '#59617C';
const SUPPLY = ['5V', '3V3', 'GND1'];

export interface BoardRow {
  pin: string;
  /** Colour of the wire, or null while the pin is free. */
  color: string | null;
  supply: 'ground' | 'power' | null;
  /** Number of parts that the pin reaches. */
  parts: number;
  target: PinTarget | undefined;
}

/** Every pin of the board in the order of a list: from the highest digital one to 0, the analog pins, power, and other pins that are used. */
export function boardRows(circuit: Circuit): BoardRow[] {
  const netlist = buildNetlist(circuit);
  const { board } = netlist;
  if (!board) return [];
  const { pins } = partDef(board.type);
  const colors = boardWires(circuit);
  const digital = pins.filter((pin) => /^\d+$/.test(pin.id)).sort((a, b) => Number(b.id) - Number(a.id));
  const analog = pins.filter((pin) => isProgramPin(pin.id) && pin.id.startsWith('A'));
  const supply = SUPPLY.flatMap((id) => pins.filter((pin) => pin.id === id));
  const always = new Set([...digital, ...analog, ...supply]);
  const shown = new Set([...always].map((pin) => boardNet(netlist, pin.id)!.id));

  return [...always, ...pins.filter((pin) => !always.has(pin))].flatMap((pin) => {
    const net = boardNet(netlist, pin.id)!;
    const others = net.pins.filter((end) => end.part !== board.id);
    // Some pins are joined inside the board, for example all GND pins.
    const joined = net.pins.filter((end) => end.part === board.id).map((end) => colors.get(end.pin));
    const color = colors.get(pin.id) ?? joined.find(Boolean) ?? (others.length > 0 ? NO_WIRE : null);
    if (!always.has(pin)) {
      if (!color || shown.has(net.id)) return [];
      shown.add(net.id);
    }
    return [
      {
        pin: pin.id,
        color,
        supply: pin.kind === 'ground' || pin.kind === 'power' ? pin.kind : null,
        parts: new Set(others.map((end) => end.part)).size,
        target: targetsOf(netlist, net)[0],
      },
    ];
  });
}
