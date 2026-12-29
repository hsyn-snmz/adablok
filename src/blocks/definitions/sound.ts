import { P } from '../generator/writer';
import type { ArgDef, BlockDef } from '../types';
import { choices, num, pinFor } from './args';

const note: ArgDef = { kind: 'value', accepts: 'number', shadow: { type: 'note', fields: { NOTE: '262' } } };

export const soundBlocks: BlockDef[] = [
  {
    id: 'note',
    group: 'sound',
    shape: 'value',
    gives: 'Number',
    menu: false,
    args: { NOTE: { kind: 'note' } },
    code: (g) => [g.field('NOTE'), P.atom],
  },
  {
    id: 'tone',
    group: 'sound',
    basic: true,
    shape: 'command',
    args: { PIN: pinFor('output'), NOTE: note },
    code: (g) => g.line(`tone(${g.pin('PIN', 'sound')}, ${g.value('NOTE')});`),
  },
  {
    id: 'tone_for',
    group: 'sound',
    shape: 'command',
    args: { PIN: pinFor('output'), NOTE: note, TIME: num(500) },
    code: (g) => g.line(`tone(${g.pin('PIN', 'sound')}, ${g.value('NOTE')}, ${g.value('TIME')});`),
  },
  {
    id: 'tone_beat',
    group: 'sound',
    basic: true,
    shape: 'command',
    args: { PIN: pinFor('output'), NOTE: note, BEAT: choices('beat', '1000', '500', '250', '125') },
    code: (g) => {
      const beat = Number(g.field('BEAT'));
      // The short silence at the end keeps two equal notes apart.
      g.line(`tone(${g.pin('PIN', 'sound')}, ${g.value('NOTE')}, ${Math.floor(beat * 0.9)});`);
      g.line(`delay(${beat});`);
    },
  },
  {
    id: 'no_tone',
    group: 'sound',
    basic: true,
    shape: 'command',
    args: { PIN: pinFor('output') },
    code: (g) => g.line(`noTone(${g.pin('PIN', 'sound')});`),
  },
];
