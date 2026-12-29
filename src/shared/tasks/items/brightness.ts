import { inGroup, keeps, readsPin } from '../conditions';
import { num } from '@parts/art-types';
import type { Situation, TaskDef } from '../types';
import { answers } from '../watch';

const readsKnob = (situation: Situation) =>
  readsPin(
    situation,
    ['pot_read', 'analog_read'],
    situation.wiring.knobs.map((item) => item.pin),
  );
/** Part of the whole turn between two positions that are compared. */
const FAR = 50;
/** One picture holds only a few pulses of the power control, so the measured light trembles a little. */
const FLICKER = 0.12;

export const brightness = {
  id: 'brightness',
  steps: [
    {
      kind: 'circuit',
      show: { parts: ['led', 'resistor'] },
      done: ({ wiring }) => wiring.dimmableLeds.length > 0,
    },
    { kind: 'circuit', show: { parts: ['potentiometer'] }, done: ({ wiring }) => wiring.knobs.length > 0 },
    inGroup('variables', (situation) => keeps(situation, readsKnob(situation))),
    inGroup('math', (situation) => {
      const { program, wiring } = situation;
      return program.running.some((node) => {
        if (node.type !== 'analog_write') return false;
        const pin = program.pinOf(node);
        if (pin !== undefined && !wiring.dimmableLeds.some((item) => item.pin === pin)) return false;
        const value = node.inputs['VALUE']?.[0];
        return (
          value !== undefined &&
          program.reads(value, readsKnob(situation)) &&
          program.reads(value, ({ type }) => type === 'map' || type === 'arithmetic')
        );
      });
    }),
    {
      kind: 'result',
      show: { control: 'potentiometer' },
      watch: ({ wiring }) =>
        answers(
          150,
          (moment) => ({
            key: num(moment.state(wiring.knobs[0]?.id ?? '')['turn']),
            shown: num(moment.state(wiring.dimmableLeds[0]?.id ?? '')['brightness']),
          }),
          (phases) => {
            const sorted = [...phases].sort((a, b) => Number(a.key) - Number(b.key));
            const first = sorted[0]!;
            const last = sorted.at(-1)!;
            const rises = sorted.every(
              (phase, index) => index === 0 || phase.shown >= sorted[index - 1]!.shown - FLICKER,
            );
            return Number(last.key) - Number(first.key) >= FAR && rises && last.shown - first.shown >= 0.2;
          },
          (a, b) => Math.abs(a - b) <= FLICKER,
        ),
    },
  ],
} as const satisfies TaskDef;
