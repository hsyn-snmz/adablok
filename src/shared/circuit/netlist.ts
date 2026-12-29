import { partDef, pinDef } from '@parts/registry';
import type { Circuit, PartInstance, WireEnd } from '../project-schema';
import { boardOf, isBoard } from './board';
import { HOLES_BY_ID } from './breadboard';
import { seatedLegs } from './geometry';

export const pinKey = (part: string, pin: string) => `${part}:${pin}`;

export interface Net {
  id: number;
  /** Legs of parts on this net, without breadboard holes. */
  pins: WireEnd[];
  wires: string[];
  /** Breadboard strips that belong to it. */
  strips: { board: string; strip: string }[];
}

export interface Netlist {
  nets: Net[];
  netOf(part: string, pin: string): Net;
  parts: ReadonlyMap<string, PartInstance>;
  board: PartInstance | undefined;
}

class UnionFind {
  private readonly parent = new Map<string, string>();
  find(item: string): string {
    let root = item;
    for (let next = this.parent.get(root); next !== undefined && next !== root; next = this.parent.get(root))
      root = next;
    for (let step = item; step !== root;) {
      const next = this.parent.get(step) ?? root;
      this.parent.set(step, root);
      step = next;
    }
    if (!this.parent.has(root)) this.parent.set(root, root);
    return root;
  }
  join(a: string, b: string): void {
    this.parent.set(this.find(a), this.find(b));
  }
}

/** Finds everything that is connected by wires, breadboard strips and connections inside parts. */
export function buildNetlist(circuit: Circuit): Netlist {
  const sets = new UnionFind();
  const parts = new Map(circuit.parts.map((part) => [part.id, part]));
  const nodeOf = (end: WireEnd): string => {
    const type = parts.get(end.part)?.type;
    if (type === 'breadboard') return `${end.part}|${HOLES_BY_ID.get(end.pin)?.strip ?? end.pin}`;
    return pinKey(end.part, end.pin);
  };

  for (const [leg, hole] of seatedLegs(circuit)) sets.join(leg, nodeOf(hole));
  for (const wire of circuit.wires) sets.join(nodeOf(wire.from), nodeOf(wire.to));
  for (const part of circuit.parts) {
    if (part.type === 'breadboard') continue;
    for (const [first, ...rest] of partDef(part.type).joined ?? []) {
      for (const pin of rest) sets.join(pinKey(part.id, first!), pinKey(part.id, pin));
    }
  }

  const nets = new Map<string, Net>();
  const netFor = (node: string): Net => {
    const root = sets.find(node);
    let net = nets.get(root);
    if (!net) nets.set(root, (net = { id: nets.size, pins: [], wires: [], strips: [] }));
    return net;
  };
  for (const part of circuit.parts) {
    if (part.type === 'breadboard') continue;
    for (const pin of partDef(part.type).pins)
      netFor(pinKey(part.id, pin.id)).pins.push({ part: part.id, pin: pin.id });
  }
  const strips = new Set<string>();
  const addStrip = (end: WireEnd) => {
    const node = nodeOf(end);
    if (parts.get(end.part)?.type !== 'breadboard' || strips.has(node)) return;
    strips.add(node);
    netFor(node).strips.push({ board: end.part, strip: node.slice(node.indexOf('|') + 1) });
  };
  for (const hole of seatedLegs(circuit).values()) addStrip(hole);
  for (const wire of circuit.wires) {
    netFor(nodeOf(wire.from)).wires.push(wire.id);
    addStrip(wire.from);
    addStrip(wire.to);
  }

  return {
    nets: [...nets.values()],
    netOf: (part, pin) => netFor(nodeOf({ part, pin })),
    parts,
    board: boardOf(circuit),
  };
}

export interface PinTarget extends WireEnd {
  type: string;
  /** Resistors between the board pin and this leg. */
  through: string[];
}

/** Legs that a net reaches, first directly and then through resistors. */
export function targetsOf(netlist: Netlist, start: Net): PinTarget[] {
  const targets: PinTarget[] = [];
  const seen = new Set<number>([start.id]);
  const queue: { net: Net; through: string[] }[] = [{ net: start, through: [] }];
  for (let item = queue.shift(); item; item = queue.shift()) {
    const { net, through } = item;
    // Power and ground are common to everything; following them would connect all parts with each other.
    if (through.length > 0 && isSupply(netlist, net)) continue;
    for (const end of net.pins) {
      const type = netlist.parts.get(end.part)!.type;
      if (isBoard(type) || through.includes(end.part)) continue;
      if (type !== 'resistor') targets.push({ ...end, type, through });
      else {
        const next = netlist.netOf(end.part, end.pin === 'a' ? 'b' : 'a');
        if (!seen.has(next.id)) {
          seen.add(next.id);
          queue.push({ net: next, through: [...through, end.part] });
        }
      }
    }
  }
  return targets;
}

export function isSupply(netlist: Netlist, net: Net): boolean {
  return net.pins.some((end) => {
    const type = netlist.parts.get(end.part)!.type;
    const kind = pinDef(type, end.pin)?.kind;
    return isBoard(type) && (kind === 'power' || kind === 'ground');
  });
}

/** Net of a pin of the board, for example `13` or `A0`. */
export const boardNet = (netlist: Netlist, pin: string): Net | undefined =>
  netlist.board && netlist.netOf(netlist.board.id, pin);

/** The part that a pin of the board controls or reads: the first target that is not a resistor. */
export function mainTarget(netlist: Netlist, pin: string): PinTarget | undefined {
  const net = boardNet(netlist, pin);
  return net && targetsOf(netlist, net)[0];
}
