import type { GroupId } from '@blocks/types';
import { inside, isLoop, type Act, type Node } from './program';
import type { Situation, StepDef } from './types';
import type { WiredLed } from './wiring';

const COLOR_BLOCKS = ['rgb_color', 'rgb_mix'];

/** Steps that several tasks begin with. */
export const ledCircuit: StepDef = {
  kind: 'circuit',
  show: { parts: ['led', 'resistor'] },
  done: ({ wiring }) => wiring.leds.length > 0,
};
export const inGroup = (group: GroupId, done: (situation: Situation) => boolean): StepDef => ({
  kind: 'blocks',
  show: { group },
  done,
});

const fits = (pin: string | undefined, led: WiredLed) => pin === undefined || pin === led.pin;
const isOn = (act: Act, led: WiredLed, on: boolean) =>
  act.kind === 'write' &&
  fits(act.pin, led) &&
  (act.level === undefined || (led.on ? act.level > 0 : act.level < 1) === on);

/** A block in the loop or in the setup that switches the LED. */
export const switches = ({ wiring, program }: Situation, on: boolean, from?: Node[]): boolean => {
  const acts = program.acts(from ?? program.running);
  return wiring.leds.some((led) => acts.some((act) => isOn(act, led, on)));
};

/** The LED is switched and stays so for a while, also when the wait is at the end of the loop. */
export function switchesAndWaits({ wiring, program }: Situation, on: boolean): boolean {
  const acts = program.acts();
  return wiring.leds.some((led) =>
    acts.some((act, start) => {
      if (!isOn(act, led, on)) return false;
      for (let step = 1; step <= acts.length; step++) {
        const next = acts[(start + step) % acts.length]!;
        if (next.kind === 'write' && fits(next.pin, led)) return false;
        if (next.kind === 'wait' && next.ms !== 0) return true;
      }
      return false;
    }),
  );
}

/** Colours in their order and for their time, never two at once. */
export function lightsInOrder({ wiring, program }: Situation, order: { color: string; ms: number }[]): boolean {
  const acts = program.acts();
  const lit = new Map<string, boolean>();
  const phases: { color: string; ms: number }[] = [];
  // The second turn shows how the end of the loop meets its beginning.
  for (const turn of [1, 2]) {
    for (const act of acts) {
      if (act.kind === 'write') {
        for (const led of wiring.leds)
          if (fits(act.pin, led) && act.level !== undefined) lit.set(led.id, (led.on ? act.level : 1 - act.level) > 0);
      } else if (act.kind === 'wait') {
        if (act.ms === undefined) return false;
        const now = [...new Set(wiring.leds.filter((led) => lit.get(led.id)).map((led) => led.color))];
        if (now.length > 1 && act.ms > 0) return false;
        if (turn === 1 || now.length === 0 || act.ms === 0) continue;
        const last = phases.at(-1);
        if (last?.color === now[0]) last!.ms += act.ms;
        else phases.push({ color: now[0]!, ms: act.ms });
      }
    }
  }
  if (phases.length === order.length + 1 && phases[0]!.color === phases.at(-1)!.color)
    phases[0]!.ms += phases.pop()!.ms;
  const start = order.findIndex((step) => step.color === phases[0]?.color);
  return (
    phases.length === order.length &&
    phases.every(({ color, ms }, index) => {
      const wanted = order[(start + index) % order.length]!;
      return color === wanted.color && Math.abs(ms - wanted.ms) <= wanted.ms * 0.2;
    })
  );
}

/** Reading of a pin: with the block of the part or with a plain one. */
export const readsPin =
  ({ program }: Situation, types: string[], pins: string[]) =>
  (node: Node): boolean => {
    if (!types.includes(node.type)) return false;
    const pin = program.pinOf(node);
    return pin === undefined || pins.includes(pin);
  };

export interface Decision {
  node: Node;
  questions: Node[];
  branches: Node[][];
  hasElse: boolean;
}
/** The `if` blocks that ask about something. */
export function decisions({ program }: Situation, about: (node: Node) => boolean): Decision[] {
  return program.running
    .filter((node) => node.type === 'if')
    .map((node) => {
      const list = (name: RegExp) => Object.entries(node.inputs).filter(([key]) => name.test(key));
      return {
        node,
        questions: list(/^IF\d+$/).flatMap(([, nodes]) => nodes),
        branches: [...list(/^DO\d+$/), ...list(/^ELSE$/)].map(([, nodes]) => nodes),
        hasElse: node.state['other'] === true,
      };
    })
    .filter(({ questions }) => questions.some((question) => program.reads(question, about)));
}

/** One branch switches the LED on and another one switches it off. */
export const switchesBothWays = (situation: Situation, about: (node: Node) => boolean): boolean =>
  decisions(situation, about).some(({ branches }) => {
    const on = branches.findIndex((branch) => switches(situation, true, branch));
    const off = branches.findIndex((branch, index) => index !== on && switches(situation, false, branch));
    return on >= 0 && off >= 0;
  });

/** A variable gets its value from a reading while the program runs. */
export const keeps = ({ program }: Situation, reading: (node: Node) => boolean): boolean =>
  program.running.some(
    (node) =>
      ['var_set', 'var_create'].includes(node.type) &&
      (node.inputs['VALUE'] ?? []).some((value) => inside(value).some(reading)),
  );

/** Different notes that are heard for a while. */
export function notesIn({ program }: Situation, from?: Node[]): number {
  const acts = program.acts(from);
  const heard = acts.flatMap((act, index) => {
    if (act.kind !== 'tone') return [];
    const next = acts[index + 1];
    return next?.kind === 'wait' && next.ms !== 0 ? [act.note ?? `unknown ${index}`] : [];
  });
  return new Set(heard).size;
}
export const repeatedNotes = (situation: Situation): number =>
  Math.max(
    0,
    ...situation.program.running
      .filter(isLoop)
      .filter(
        (node) => node.type !== 'repeat' || Number(situation.program.valueOf(node.inputs['TIMES']?.[0]) ?? 2) >= 2,
      )
      .map((node) => notesIn(situation, node.inputs['DO'] ?? [])),
  );
/** The sound stops and there is a pause. */
export function pauses({ program }: Situation): boolean {
  const acts = program.acts();
  return acts.some((act, start) => {
    if (act.kind !== 'quiet') return false;
    const next = acts[(start + 1) % acts.length]!;
    return next.kind === 'wait' && next.ms !== 0;
  });
}

/** Shows a colour on the RGB LED, with its own blocks or pin by pin. */
export const colorsLed = ({ wiring, program }: Situation, nodes: Node[]): boolean =>
  nodes.some((node) => {
    if (COLOR_BLOCKS.includes(node.type)) {
      const pins = ['REDPIN', 'GREENPIN', 'BLUEPIN'].map((name) => program.pinOf(node, name));
      return wiring.rgbLeds.some((led) => pins.every((pin) => pin === undefined || led.pins.includes(pin)));
    }
    if (node.type !== 'analog_write' && node.type !== 'digital_write') return false;
    const pin = program.pinOf(node);
    return wiring.rgbLeds.some((led) => pin === undefined || led.pins.includes(pin));
  });
