import { inGroup, ledCircuit, readsPin, switchesBothWays } from '../conditions';
import { num } from '@parts/art-types';
import type { Situation, TaskDef } from '../types';
import { answers, isLit } from '../watch';

const readsLight = (situation: Situation) =>
  readsPin(
    situation,
    ['light_read', 'analog_read'],
    situation.wiring.lightSensors.map((item) => item.pin),
  );

export const night = {
  id: 'night',
  steps: [
    ledCircuit,
    {
      kind: 'circuit',
      show: { parts: ['ldr', 'resistor', 'resistor'] },
      done: ({ wiring }) => wiring.lightSensors.length > 0,
    },
    inGroup('logic', (situation) =>
      situation.program.running.some(
        (node) => node.type === 'compare' && situation.program.reads(node, readsLight(situation)),
      ),
    ),
    inGroup('pins', (situation) => switchesBothWays(situation, readsLight(situation))),
    {
      kind: 'result',
      show: { control: 'ldr' },
      watch: ({ wiring }) =>
        answers(
          300,
          (moment) => ({
            key: num(moment.state(wiring.lightSensors[0]?.id ?? '')['light']),
            shown: wiring.leds.some((item) => isLit(moment, item.id)),
          }),
          (phases) => {
            const light = (lit: boolean) => phases.filter((phase) => phase.shown === lit).map(({ key }) => Number(key));
            const dark = light(true);
            const bright = light(false);
            return dark.length > 0 && bright.length > 0 && Math.max(...dark) < Math.min(...bright);
          },
        ),
    },
  ],
} as const satisfies TaskDef;
