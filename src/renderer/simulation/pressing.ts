import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { partDef } from '@parts/registry';
import type { Issue } from '@shared/checks';
import { isBoard } from '@shared/circuit/board';
import type { Circuit, PartInstance } from '@shared/project-schema';
import { setControl, useSimulation } from '../stores/simulation';

/** Mistakes that explain why a part does not do what the user expects; the circuit section lists all of them. */
const EXPLAINS = new Set([
  'ledResistor',
  'lightResistor',
  'needsPull',
  'noVoltage',
  'commonGround',
  'motorOnPin',
  'pumpOnPin',
  'driverBattery',
  'onlyFiveVolts',
  'lcdPins',
  'bluetoothLevel',
  'bluetoothWeak',
  'noSupply',
  'ledReversed',
  'buttonSameRow',
  'buttonOtherLeg',
  'buttonNeedsPullDown',
]);
/** The notes that stand beside their parts. */
export function explainingNotes(circuit: Circuit, issues: Issue[]) {
  const parts = new Map(circuit.parts.map((part) => [part.id, part]));
  return issues.flatMap((issue) => {
    const part = parts.get(issue.circuit?.find((id) => parts.has(id)) ?? '');
    return part && EXPLAINS.has(issue.key) ? [{ issue, part }] : [];
  });
}
/** The wires of a short circuit glow while the board is off because of it. */
export function useShortWires(issues: Issue[]): ReadonlySet<string> {
  const shorted = useSimulation((state) => state.shorted);
  return useMemo(
    () =>
      new Set(shorted ? issues.filter((issue) => issue.key === 'short').flatMap((issue) => issue.circuit ?? []) : []),
    [shorted, issues],
  );
}

/** Parts that may be hidden behind the controls of another part. */
export const isLarge = ({ type }: PartInstance): boolean => type === 'breadboard' || isBoard(type);

/** Buttons are pressed on the part itself; everything else opens its controls next to it. */
export const isAdjustable = ({ type }: PartInstance): boolean =>
  partDef(type).panel !== undefined || (partDef(type).controls ?? []).some((control) => control.kind !== 'press');
export const pressControl = (part: PartInstance): string | undefined =>
  isAdjustable(part) ? undefined : partDef(part.type).controls?.find((control) => control.kind === 'press')?.id;

/** Holding a push button with the mouse or a key, and locking it. */
export function usePress(part: string, control: string) {
  const [locked, setLocked] = useState(false);
  const running = useSimulation((state) => state.state === 'running');
  const paused = useSimulation((state) => state.paused);
  /** Pressed while the program stood still. */
  const held = useRef(false);
  const press = (down: boolean) => setControl(part, control, down || locked ? 1 : 0);
  // After a new start every button is up again.
  useEffect(() => setLocked(false), [running]);
  // The mouse is needed for "Next block", so a click keeps the button down while the program is paused.
  const toggle = (byClick: boolean) => {
    held.current = byClick && !locked;
    setLocked(!locked);
    setControl(part, control, locked ? 0 : 1);
  };
  useEffect(() => {
    if (paused || !held.current) return;
    // The program gets a moment to notice the button.
    const timer = setTimeout(() => {
      held.current = false;
      setLocked(false);
      setControl(part, control, 0);
    }, 300);
    return () => clearTimeout(timer);
  }, [paused, part, control]);

  /** Says whether the button is now held. */
  const down = (): boolean => {
    if (paused) toggle(true);
    else press(true);
    return !paused;
  };
  const up = () => {
    if (!paused) press(false);
  };
  const isKey = ({ key }: KeyboardEvent) => key === ' ' || key === 'Enter';
  return {
    locked,
    down,
    up,
    release: () => press(false),
    lock: () => toggle(false),
    keys: {
      onKeyDown: (event: KeyboardEvent) => {
        if (isKey(event) && !event.repeat) down();
        if (event.key === ' ') event.preventDefault();
      },
      onKeyUp: (event: KeyboardEvent) => {
        if (isKey(event)) up();
      },
      onBlur: up,
    },
  };
}
