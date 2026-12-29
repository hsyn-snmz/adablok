import { create } from 'zustand';
import { boardOf } from '@shared/circuit/board';
import { endPosition, type Point } from '@shared/circuit/geometry';
import type { Circuit, WireEnd } from '@shared/project-schema';
import type { Probes } from '@simulation/protocol';

export type ProbeColor = 'red' | 'black';
/** A probe touches a leg or a hole, or lies somewhere beside. */
export interface ProbePlace extends Point {
  end: WireEnd | null;
}
interface VoltmeterState {
  /** Null while the voltmeter is put away. The places are not saved in the project. */
  probes: Record<ProbeColor, ProbePlace> | null;
  /** Null when the probes are not joined; undefined before the first reading. */
  volts: number | null | undefined;
}
export const useVoltmeter = create<VoltmeterState>(() => ({ probes: null, volts: undefined }));

/** Starts on 5V and GND, so the first thing to see is a reading. */
export function takeVoltmeter(circuit: Circuit): void {
  const board = boardOf(circuit)!;
  const at = (pin: string): ProbePlace => {
    const end = { part: board.id, pin };
    return { ...endPosition(circuit, end)!, end };
  };
  useVoltmeter.setState({ probes: { red: at('5V'), black: at('GND1') }, volts: undefined });
}
export const putVoltmeterAway = (): void => useVoltmeter.setState({ probes: null, volts: undefined });
export function moveProbe(color: ProbeColor, place: ProbePlace): void {
  const { probes } = useVoltmeter.getState();
  if (probes) useVoltmeter.setState({ probes: { ...probes, [color]: place } });
}

/** What the simulation has to measure. */
export function probesOf({ probes }: VoltmeterState): Probes {
  return probes?.red.end && probes.black.end ? [probes.red.end, probes.black.end] : null;
}
