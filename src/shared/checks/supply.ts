import { boardNet } from '../circuit/netlist';
import { tiesOf } from '../circuit/paths';
import type { Check, Issue } from './types';

/** 5V or 3.3V touches GND without anything in between. */
export const shortCircuit: Check = ({ netlist }) =>
  netlist.nets.flatMap((net): Issue[] => {
    const { ground, power } = tiesOf(netlist, net);
    if (!ground || !power) return [];
    const parts = net.pins.map((end) => end.part).filter((id) => id !== netlist.board?.id);
    return [{ key: 'short', level: 'stop', circuit: [...net.wires, ...parts] }];
  });

/** An output pin tied to GND or 5V would be damaged by its own current. */
export const outputOnSupply: Check = ({ netlist, code }) =>
  (code?.pins ?? []).flatMap(({ pin, actions }): Issue[] => {
    const net = boardNet(netlist, pin);
    const block = (actions.write ?? actions.pwm ?? actions.sound)?.[0];
    if (!net || !block) return [];
    const { ground, power } = tiesOf(netlist, net);
    if (!ground && !power) return [];
    return [{ key: ground ? 'pinOnGround' : 'pinOnPower', level: 'stop', values: { pin }, circuit: net.wires }];
  });

export const usbPins: Check = ({ netlist }) => {
  const used = ['0', '1'].filter((pin) => (boardNet(netlist, pin)?.pins.length ?? 0) > 1);
  if (used.length === 0) return [];
  return [{ key: 'usbPins', level: 'warning', circuit: used.flatMap((pin) => boardNet(netlist, pin)!.wires) }];
};
