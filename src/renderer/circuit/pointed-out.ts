import { useMemo } from 'react';
import { boardNet, type Netlist } from '@shared/circuit/netlist';
import type { Circuit } from '@shared/project-schema';
import { useCircuitUi } from '../stores/circuit';

/** Wires that glow and parts with a frame: a chosen pin, a message or a chosen wire points them out. */
export function usePointedOut(circuit: Circuit, netlist: Netlist) {
  const { selection, shownPin, pointed } = useCircuitUi();
  const glowWires = useMemo((): ReadonlySet<string> => {
    const wires = new Set([...pointed].filter((id) => circuit.wires.some((wire) => wire.id === id)));
    if (selection?.kind === 'wire') wires.add(selection.id);
    const net = shownPin ? boardNet(netlist, shownPin) : undefined;
    for (const wire of net?.wires ?? []) wires.add(wire);
    return wires;
  }, [pointed, selection, shownPin, netlist, circuit.wires]);
  const framed = useMemo((): ReadonlySet<string> => {
    const ids = new Set(pointed);
    const net = shownPin ? boardNet(netlist, shownPin) : undefined;
    for (const end of net?.pins ?? []) if (end.part !== netlist.board?.id) ids.add(end.part);
    return new Set(circuit.parts.map((part) => part.id).filter((id) => ids.has(id)));
  }, [pointed, shownPin, netlist, circuit.parts]);
  return { glowWires, framed };
}
