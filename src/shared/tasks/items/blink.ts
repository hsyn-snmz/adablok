import { inGroup, ledCircuit, switchesAndWaits } from '../conditions';
import type { TaskDef } from '../types';
import { blinking } from '../watch';

export const blink = {
  id: 'blink',
  steps: [
    ledCircuit,
    inGroup('time', (situation) => switchesAndWaits(situation, true)),
    inGroup('time', (situation) => switchesAndWaits(situation, true) && switchesAndWaits(situation, false)),
    { kind: 'result', show: { start: true }, watch: ({ wiring }) => blinking(wiring.leds.map((item) => item.id)) },
  ],
} as const satisfies TaskDef;
