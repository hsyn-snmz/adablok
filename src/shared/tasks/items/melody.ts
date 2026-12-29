import { inGroup, notesIn, pauses, repeatedNotes } from '../conditions';
import type { TaskDef } from '../types';
import { melody as heard } from '../watch';

const NOTES = 3;

export const melody = {
  id: 'melody',
  steps: [
    { kind: 'circuit', show: { parts: ['buzzer'] }, done: ({ wiring }) => wiring.buzzers.length > 0 },
    inGroup('sound', (situation) => notesIn(situation) >= NOTES),
    inGroup('loops', (situation) => repeatedNotes(situation) >= NOTES),
    inGroup('sound', pauses),
    { kind: 'result', show: { start: true }, watch: ({ wiring }) => heard(wiring.buzzers.map((item) => item.id)) },
  ],
} as const satisfies TaskDef;
