import type { ProblemKind } from '@blocks/generator/writer';
import { partDef } from '@parts/registry';
import { controllerOf, hasPin, isProgramPin, onlyMeasures, pinList } from '../circuit/board';
import { needsPullUp } from '../circuit/facts';
import { boardNet, targetsOf } from '../circuit/netlist';
import type { Check, CheckInput, Issue } from './types';

const WARNINGS: ReadonlySet<ProblemKind> = new Set<ProblemKind>(['pinConflict', 'pinComputed']);

/** Blocks that are not finished. */
export const unfinished: Check = ({ code }) =>
  (code?.problems ?? []).map(({ kind, block, detail }) => ({
    key: `block.${kind}`,
    level: WARNINGS.has(kind) ? 'warning' : 'stop',
    block,
    values: kind === 'pinConflict' && detail ? { pin: detail } : { text: detail ?? '' },
  }));

const attached = ({ netlist }: CheckInput, pin: string): boolean =>
  (boardNet(netlist, pin)?.pins ?? []).some((end) => end.part !== netlist.board?.id);

/** The program uses a pin that has nothing on it, perhaps because the part sits on another pin. */
export const emptyPins: Check = (input) => {
  const { netlist, code } = input;
  if (!netlist.board || !code) return [];
  const used = new Set(code.pins.map((item) => item.pin));
  const free = partDef(netlist.board.type)
    .pins.map((pin) => pin.id)
    .filter((pin) => isProgramPin(pin) && !used.has(pin) && attached(input, pin));
  return code.pins.flatMap(({ pin, actions, noise }): Issue[] => {
    const block = Object.values(actions)
      .flat()
      .find((id) => !noise?.includes(id));
    if (!block || !hasPin(netlist.board!.type, pin) || attached(input, pin)) return [];
    for (const otherPin of free) {
      const target = targetsOf(netlist, boardNet(netlist, otherPin)!)[0];
      const fits = target && partDef(target.type).uses?.some((use) => actions[use]);
      if (fits)
        return [
          {
            key: 'otherPin',
            level: 'warning',
            block,
            circuit: [target.part],
            values: { pin, otherPin, part: target.type },
          },
        ];
    }
    return [{ key: 'emptyPin', level: 'warning', values: { pin }, block }];
  });
};

/** Not every board has every pin, and two pins of the Nano only measure. */
export const boardPins: Check = ({ netlist, code }) =>
  (code?.pins ?? []).flatMap(({ pin, actions }): Issue[] => {
    const issue = (key: string, block?: string): Issue[] =>
      block ? [{ key, level: 'warning', values: { pin }, block }] : [];
    if (!hasPin(netlist.board?.type, pin)) return issue('noSuchPin', Object.values(actions)[0]?.[0]);
    if (!onlyMeasures(netlist.board?.type, pin)) return [];
    return issue('onlyMeasures', Object.entries(actions).find(([use]) => use !== 'analog')?.[1][0]);
  });

/** Only pins whose setting the user has taken over can be wrong. */
export const pinModes: Check = ({ netlist, code }) =>
  (code?.pins ?? []).flatMap(({ pin, actions, modes }): Issue[] => {
    if (!code || code.auto.some((line) => line.key === `pinMode ${pin}`)) return [];
    // The generator already warns about pins that are both read and written.
    if (actions.read && actions.write) return [];
    if (actions.write && !modes.some((item) => item.mode === 'OUTPUT'))
      return [{ key: 'notOutput', level: 'warning', values: { pin }, block: actions.write[0]! }];
    if (!actions.read) return [];
    const input = modes.find((item) => item.mode !== 'OUTPUT');
    if (!input) return [{ key: 'notInput', level: 'warning', values: { pin }, block: actions.read[0]! }];
    if (input.mode === 'INPUT' && needsPullUp(netlist, pin))
      return [{ key: 'floating', level: 'warning', values: { pin }, block: input.block }];
    return [];
  });

export const serialStart: Check = ({ code }) => {
  const first = code?.lines.find((line) => /\bSerial\.(?!begin)/.test(line.text) && line.block);
  if (!first || code!.text.includes('Serial.begin(')) return [];
  return [{ key: 'serialStart', level: 'warning', block: first.block! }];
};

/** `tone` uses the timer that drives PWM on two pins. */
export const toneAndPwm: Check = ({ code, netlist }) => {
  const { toneTimer } = controllerOf(netlist.board?.type);
  const pins = code?.pins ?? [];
  if (!pins.some((item) => item.actions.sound)) return [];
  return pins
    .filter((item) => toneTimer.includes(item.pin) && item.actions.pwm)
    .map((item) => ({
      key: 'toneAndPwm',
      level: 'warning',
      values: { pins: pinList(toneTimer) },
      block: item.actions.pwm![0]!,
    }));
};
