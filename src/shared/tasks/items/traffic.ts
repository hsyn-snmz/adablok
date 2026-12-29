import { inGroup, lightsInOrder } from '../conditions';
import type { Situation, TaskDef } from '../types';
import { sequence } from '../watch';

const ORDER = [
  { color: 'red', ms: 3000 },
  { color: 'green', ms: 3000 },
  { color: 'yellow', ms: 1000 },
];
const colorsOf = ({ wiring }: Situation) =>
  ORDER.map(({ color }) => wiring.ofType('led').find((item) => (item.props['color'] ?? 'red') === color));
const pinsOf = ({ wiring }: Situation) =>
  new Set(ORDER.flatMap(({ color }) => wiring.leds.find((item) => item.color === color)?.pin ?? []));

export const traffic = {
  id: 'traffic',
  steps: [
    {
      kind: 'circuit',
      show: { parts: ['led', 'led', 'led', 'resistor', 'resistor', 'resistor'] },
      done: (situation) => colorsOf(situation).every(Boolean) && situation.wiring.has('resistor'),
    },
    {
      kind: 'circuit',
      show: { wires: ['led', 'resistor'] },
      done: (situation) => pinsOf(situation).size === ORDER.length,
    },
    inGroup('pins', (situation) => lightsInOrder(situation, ORDER)),
    { kind: 'result', show: { start: true }, watch: ({ wiring }) => sequence(wiring.leds, ORDER) },
  ],
} as const satisfies TaskDef;
