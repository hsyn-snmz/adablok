import { colorsLed, inGroup } from '../conditions';
import type { Node } from '../program';
import type { Situation, TaskDef } from '../types';
import { colors as seenColors } from '../watch';

/** Calls of functions that show a colour and wait. */
const colorCalls = (situation: Situation): Node[] =>
  situation.program.running.filter((node) => {
    if (node.type !== 'call') return false;
    const body = situation.program.functionOf(node);
    return colorsLed(situation, body) && body.some((item) => item.type === 'delay');
  });

export const colors = {
  id: 'colors',
  steps: [
    {
      kind: 'circuit',
      show: { parts: ['rgb', 'resistor', 'resistor', 'resistor'] },
      done: ({ wiring }) => wiring.rgbLeds.length > 0,
    },
    inGroup('parts', (situation) => colorsLed(situation, situation.program.nodes)),
    inGroup('functions', (situation) =>
      situation.program.functions.some(
        (body) => colorsLed(situation, body) && body.some((item) => item.type === 'delay'),
      ),
    ),
    inGroup('functions', (situation) => colorCalls(situation).length >= 3),
    { kind: 'result', show: { start: true }, watch: ({ wiring }) => seenColors(wiring.rgbLeds.map((item) => item.id)) },
  ],
} as const satisfies TaskDef;
