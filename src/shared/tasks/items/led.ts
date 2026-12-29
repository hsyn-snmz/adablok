import { inGroup, switches } from '../conditions';
import type { TaskDef } from '../types';
import { isLit } from '../watch';

export const led = {
  id: 'led',
  steps: [
    {
      kind: 'circuit',
      show: { parts: ['led', 'resistor'] },
      done: ({ wiring }) => wiring.has('led') && wiring.has('resistor'),
    },
    { kind: 'circuit', show: { wires: ['led', 'resistor'] }, done: ({ wiring }) => wiring.leds.length > 0 },
    inGroup('pins', (situation) => switches(situation, true)),
    {
      kind: 'result',
      show: { start: true },
      watch:
        ({ wiring }) =>
        (moment) =>
          moment.time > 500 && wiring.leds.some((item) => isLit(moment, item.id)),
    },
  ],
} as const satisfies TaskDef;
