import { partDef, pinDef, propsOf } from '@parts/registry';
import type { Circuit } from '../project-schema';
import { boardWires } from './board';
import { reach } from './paths';
import { boardNet, buildNetlist, isSupply, targetsOf, type Net, type Netlist, type PinTarget } from './netlist';

/** What the blocks and the C++ need to know about the circuit. */
export interface CircuitFacts {
  /** Kind of the board, such as `uno`. */
  board: string | undefined;
  /** The part a pin controls or reads. */
  target(pin: string): PinTarget | undefined;
  /** Colour of the wire at the pin. */
  wireColor(pin: string): string | undefined;
  /** Level of the pin while the button on it is pressed. */
  pressedLevel(pin: string): 'LOW' | 'HIGH';
  /** The pin is open until a button joins it with GND, so it needs the resistor inside the chip. */
  needsPullUp(pin: string): boolean;
  /** Pin of the board that a leg such as `servo.signal` is wired to, perhaps through a resistor. */
  pinOf(leg: string): string | undefined;
  /** Whether a sensor with two legs sits between the pin and 5V or between the pin and GND. */
  sensorSide(pin: string): 'power' | 'ground';
  /** Setting of the first part of a kind. */
  settingOf(type: string, id: string): string | number | boolean | undefined;
  /** Setting of the part at the pin, for example how a relay is switched. */
  setting(pin: string, id: string): string | number | boolean | undefined;
}

type Side = 'ground' | 'power';
function supplySide(netlist: Netlist, net: Net): Side | null {
  if (!isSupply(netlist, net)) return null;
  const board = netlist.board!;
  const pins = net.pins.filter((end) => end.part === board.id).map((end) => pinDef(board.type, end.pin));
  return pins.some((pin) => pin?.kind === 'ground') ? 'ground' : 'power';
}

/** The side a pin is joined with while the switch on it is closed. */
function switchedTo(netlist: Netlist, pin: string): Side | null {
  const net = boardNet(netlist, pin);
  if (!net) return null;
  for (const target of targetsOf(netlist, net)) {
    for (const contact of partDef(target.type).contacts ?? []) {
      if (!contact.includes(target.pin)) continue;
      const other = contact.find((id) => id !== target.pin)!;
      const side = supplySide(netlist, netlist.netOf(target.part, other));
      if (side) return side;
    }
  }
  return null;
}

/** Whether a resistor joins the pin with 5V or GND. */
function hasPull(netlist: Netlist, pin: string): boolean {
  const net = boardNet(netlist, pin);
  if (!net) return false;
  return net.pins.some((end) => {
    if (netlist.parts.get(end.part)?.type !== 'resistor') return false;
    return isSupply(netlist, netlist.netOf(end.part, end.pin === 'a' ? 'b' : 'a'));
  });
}

export const needsPullUp = (netlist: Netlist, pin: string): boolean =>
  switchedTo(netlist, pin) === 'ground' && !hasPull(netlist, pin);

export function circuitFacts(circuit: Circuit): CircuitFacts {
  const netlist = buildNetlist(circuit);
  const wires = boardWires(circuit);
  const target = (pin: string) => {
    const net = boardNet(netlist, pin);
    return net && targetsOf(netlist, net)[0];
  };
  return {
    target,
    board: netlist.board?.type,
    wireColor: (pin) => wires.get(pin),
    pressedLevel: (pin) => (switchedTo(netlist, pin) === 'power' ? 'HIGH' : 'LOW'),
    needsPullUp: (pin) => needsPullUp(netlist, pin),
    pinOf: (leg) => {
      const [type, name] = leg.split('.') as [string, string];
      for (const part of circuit.parts) {
        if (part.type !== type) continue;
        const [pin] = reach(netlist, netlist.netOf(part.id, name), ['resistor']).pins;
        if (pin) return pin;
      }
      return undefined;
    },
    sensorSide: (pin) => {
      const part = target(pin);
      const other = part && partDef(part.type).pins.find((item) => item.id !== part.pin);
      return part && other && supplySide(netlist, netlist.netOf(part.part, other.id)) === 'ground' ? 'ground' : 'power';
    },
    settingOf: (type, id) => {
      const part = circuit.parts.find((item) => item.type === type);
      return part && propsOf(part)[id];
    },
    setting: (pin, id) => {
      const part = target(pin);
      const found = part && netlist.parts.get(part.part);
      return found && propsOf(found)[id];
    },
  };
}
