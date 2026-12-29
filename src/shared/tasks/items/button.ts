import { decisions, inGroup, ledCircuit, readsPin, switches, switchesBothWays } from '../conditions';
import type { Situation, TaskDef } from '../types';
import { answers, isLit } from '../watch';

const asksButton = (situation: Situation) =>
  readsPin(
    situation,
    ['is_pressed', 'digital_read'],
    situation.wiring.buttons.map((item) => item.pin),
  );

export const button = {
  id: 'button',
  steps: [
    ledCircuit,
    { kind: 'circuit', show: { parts: ['button'] }, done: ({ wiring }) => wiring.buttons.length > 0 },
    inGroup('logic', (situation) => decisions(situation, asksButton(situation)).some((item) => item.hasElse)),
    inGroup('pins', (situation) => {
      const about = asksButton(situation);
      // With the plain question the first branch is the pressed one; other questions may be turned around.
      const reversed = decisions(situation, about).every(
        ({ questions, branches }) =>
          questions[0]?.type === 'is_pressed' && !switches(situation, true, branches[0] ?? []),
      );
      return switchesBothWays(situation, about) && !reversed;
    }),
    {
      kind: 'result',
      show: { control: 'button' },
      watch: ({ wiring }) =>
        answers(
          150,
          (moment) => ({
            key: wiring.buttons.some((item) => moment.state(item.id)['pressed']),
            shown: wiring.leds.some((item) => isLit(moment, item.id)),
          }),
          // It ends with the button up again, so an LED that stays on does not count.
          (phases) =>
            phases.length === 2 && phases[1]!.key === false && phases.every(({ key, shown }) => key === shown),
        ),
    },
  ],
} as const satisfies TaskDef;
