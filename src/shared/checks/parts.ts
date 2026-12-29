import { partDef, pinDef, pinsOf } from '@parts/registry';
import { isBoard } from '../circuit/board';
import { isOpen, isTied, reach, terminals, tiesOf } from '../circuit/paths';
import type { CheckInput, Check, Issue } from './types';

const ofType = ({ circuit }: CheckInput, type: string) => circuit.parts.filter((part) => part.type === type);
const EVERYTHING = ['resistor', 'contact'] as const;

/** The lights inside a part, as pairs of legs. */
const LIGHTS: Record<string, [string, string][]> = {
  led: [['anode', 'cathode']],
  rgb: ['red', 'green', 'blue'].map((leg) => [leg, 'common']),
  digit: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'].map((leg) => [leg, 'com1']),
};

/** No resistor on either side of an LED. */
export const ledResistor: Check = (input) =>
  input.circuit.parts.flatMap(({ id, type }): Issue[] => {
    const { netlist } = input;
    const bare = LIGHTS[type]?.some((legs) => {
      const [a, b] = legs.map((pin) => reach(netlist, netlist.netOf(id, pin), ['contact'], id)) as [Reach, Reach];
      return isTied(a) && isTied(b) && (a.power || b.power || a.pins.length + b.pins.length > 0);
    });
    return bare
      ? [
          {
            key: type === 'led' ? 'ledResistor' : 'lightResistor',
            level: 'warning',
            values: { part: type },
            circuit: [id],
          },
        ]
      : [];
  });
type Reach = ReturnType<typeof reach>;

export const ledReversed: Check = (input) =>
  ofType(input, 'led').flatMap(({ id }): Issue[] => {
    const { netlist } = input;
    const [plus, minus] = ['anode', 'cathode'].map((pin) =>
      reach(netlist, netlist.netOf(id, pin), [...EVERYTHING], id),
    ) as [ReturnType<typeof reach>, ReturnType<typeof reach>];
    const plusOnGround = plus.ground && !plus.power && plus.pins.length === 0 && isTied(minus) && !minus.ground;
    const minusOnPower = minus.power && !minus.ground && minus.pins.length === 0 && isTied(plus) && !plus.power;
    if (!plusOnGround && !minusOnPower) return [];
    return [{ key: 'ledReversed', level: 'warning', circuit: [id] }];
  });

/** Terminals of a button and what is known about them. */
function buttonSides(input: CheckInput, id: string) {
  const { netlist } = input;
  return ['a1', 'b1'].map((pin) => {
    const net = netlist.netOf(id, pin);
    return { pin, net, near: tiesOf(netlist, net), far: reach(netlist, net, ['resistor'], id) };
  }) as [Side, Side];
}
interface Side {
  pin: string;
  net: ReturnType<CheckInput['netlist']['netOf']>;
  near: ReturnType<typeof tiesOf>;
  far: ReturnType<typeof reach>;
}
/** Pins that the program reads through the button. */
const readPins = ({ code }: CheckInput, side: Side) =>
  side.near.pins.filter((pin) => !code?.pins.find((item) => item.pin === pin)?.actions.write);

export const buttonSameRow: Check = (input) =>
  ofType(input, 'button').flatMap(({ id }): Issue[] => {
    const [a, b] = buttonSides(input, id);
    return a.net.id === b.net.id ? [{ key: 'buttonSameRow', level: 'warning', circuit: [id] }] : [];
  });

export const buttonOtherLeg: Check = (input) =>
  ofType(input, 'button').flatMap(({ id }): Issue[] => {
    const [a, b] = buttonSides(input, id);
    if (a.net.id === b.net.id) return [];
    for (const [side, other] of [
      [a, b],
      [b, a],
    ] as const) {
      if (readPins(input, side).length === 0) continue;
      if (!isTied(other.far)) return [{ key: 'buttonOtherLeg', level: 'warning', circuit: [id] }];
      if (other.near.power && !other.near.ground && !side.far.ground && !pullsDown(input, side))
        return [{ key: 'buttonNeedsPullDown', level: 'warning', values: { pin: side.near.pins[0]! }, circuit: [id] }];
    }
    return [];
  });

/** A resistor between the net of the pin and GND. The pin itself ends other searches, so this looks past it. */
function pullsDown({ netlist }: CheckInput, side: Side): boolean {
  return side.net.pins.some((end) => {
    if (netlist.parts.get(end.part)?.type !== 'resistor') return false;
    return tiesOf(netlist, netlist.netOf(end.part, end.pin === 'a' ? 'b' : 'a')).ground;
  });
}

/** Legs that lead nowhere. A part gets one message, not one for every leg. */
export const openLegs: Check = (input) =>
  input.circuit.parts.flatMap((part): Issue[] => {
    const { id, type } = part;
    if (isBoard(type) || type === 'breadboard') return [];
    const { netlist } = input;
    // A battery or supply with joined ends has a message of its own.
    if (['battery', 'supply-5v'].includes(type) && netlist.netOf(id, 'plus') === netlist.netOf(id, 'minus')) return [];
    const own = pinsOf(part);
    const optional = new Set(partDef(type).pins.flatMap((pin) => (pin.optional || !own.includes(pin) ? [pin.id] : [])));
    const all = terminals(type).filter((pins) => !pins.every((pin) => optional.has(pin)));
    const open = all.filter((pins) => pins.every((pin) => isOpen(netlist, id, pin)));
    if (open.length === 0) {
      const nets = all.map((pins) => netlist.netOf(id, pins[0]!).id);
      const joined = type !== 'button' && nets.length === 2 && nets[0] === nets[1];
      return joined ? [{ key: 'sameRow', level: 'warning', values: { part: type }, circuit: [id] }] : [];
    }
    // The message about the battery of a motor driver says what to do.
    const wired = partDef(type).pins.some((pin) => !isOpen(netlist, id, pin.id));
    if (type === 'l298n' && wired && isOpen(netlist, id, 'vs')) return [];
    if (open.length === all.length)
      return [{ key: 'notConnected', level: 'warning', values: { part: type }, circuit: [id] }];
    // The message about the other leg of a button says what to do.
    if (type === 'button' && buttonSides(input, id).some((side) => readPins(input, side).length > 0)) return [];
    const leg = open[0]![0]!;
    // Both ends of a resistor have the same name.
    const key = pinDef(type, leg)?.name === 'end' ? 'openEnd' : 'openLeg';
    return [{ key, level: 'warning', values: { part: type, leg }, circuit: [id] }];
  });
