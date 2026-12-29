import { partDef, pinDef } from '@parts/registry';
import type { WireEnd } from '../project-schema';
import { isProgramPin } from './board';
import type { Net, Netlist } from './netlist';

export type Supply = 'ground' | 'power';

/** What a net is tied to on the board: supplies and signal pins. */
export interface Ties {
  ground: boolean;
  power: boolean;
  /** Signal pins of the board. */
  pins: string[];
}

export function tiesOf(netlist: Netlist, net: Net): Ties {
  const ties: Ties = { ground: false, power: false, pins: [] };
  for (const end of net.pins) {
    if (!netlist.board || end.part !== netlist.board.id) continue;
    const kind = pinDef(netlist.board.type, end.pin)?.kind;
    if (kind === 'ground') ties.ground = true;
    else if (kind === 'power') ties.power = true;
    else if (kind === 'signal' && isProgramPin(end.pin)) ties.pins.push(end.pin);
  }
  return ties;
}
export const isTied = ({ ground, power, pins }: Ties): boolean => ground || power || pins.length > 0;

/** Where current can go on from a leg of a part, for paths without a decision such as resistors. */
export type Conducts = 'resistor' | 'contact';

/** Everything the net reaches through the given kinds of parts. Paths end at the board. */
export function reach(netlist: Netlist, start: Net, through: Conducts[], without?: string): Ties & { nets: Net[] } {
  const found: Ties & { nets: Net[] } = { ground: false, power: false, pins: [], nets: [start] };
  for (const net of found.nets) {
    const ties = tiesOf(netlist, net);
    found.ground ||= ties.ground;
    found.power ||= ties.power;
    found.pins.push(...ties.pins);
    if (isTied(ties)) continue;
    for (const end of net.pins) {
      if (end.part === without) continue;
      for (const pin of otherLegs(netlist, end, through)) {
        const next = netlist.netOf(end.part, pin);
        if (!found.nets.includes(next)) found.nets.push(next);
      }
    }
  }
  return found;
}

function otherLegs(netlist: Netlist, end: WireEnd, through: Conducts[]): string[] {
  const { type } = netlist.parts.get(end.part)!;
  if (type === 'resistor') return through.includes('resistor') ? [end.pin === 'a' ? 'b' : 'a'] : [];
  if (!through.includes('contact')) return [];
  return (partDef(type).contacts ?? [])
    .filter((pair) => pair.includes(end.pin))
    .map(([a, b]) => (a === end.pin ? b : a));
}

/** Legs that are the same point inside the part count as one. */
export function terminals(type: string): string[][] {
  const { pins, joined = [] } = partDef(type);
  const groups = joined.map((group) => [...group]);
  for (const { id } of pins) if (!groups.some((group) => group.includes(id))) groups.push([id]);
  const order = (group: string[]) => pins.findIndex((pin) => pin.id === group[0]);
  return groups.sort((a, b) => order(a) - order(b));
}

/** True when nothing else touches this leg. */
export const isOpen = (netlist: Netlist, part: string, pin: string): boolean =>
  netlist.netOf(part, pin).pins.every((end) => end.part === part);
