import type { StatementWriter } from '../generator/writer';
import { JINGLES, SONGS, songOf, soundTime } from '../songs';
import type { BlockDef } from '../types';
import { choices, pinFor } from './args';

/** The notes stand in two lists at the top; a loop plays one after the other. */
function play(g: StatementWriter, id: string): void {
  const { notes, unit } = songOf(id);
  const { program } = g;
  const pin = g.pin('PIN', 'sound');
  const name = id + 'Notes';
  const list = program.data(name, 'const int', notes.map(([hertz]) => hertz).join(', '));
  const times = program.data(`${id}Times`, 'const byte', notes.map(([, length]) => length).join(', '));
  program.counter((i) => {
    g.line(`for (int ${i} = 0; ${i} < ${notes.length}; ${i}++) {`);
    g.line(`  tone(${pin}, ${list}[${i}], ${times}[${i}] * ${soundTime(unit)});`);
    g.line(`  delay(${times}[${i}] * ${unit});`);
  });
  g.line('}');
}

export const melodyBlocks: BlockDef[] = [
  {
    id: 'song',
    group: 'melodies',
    basic: true,
    shape: 'command',
    args: { PIN: pinFor('output'), SONG: choices('song', ...SONGS.map(({ id }) => id)) },
    code: (g) => play(g, g.field('SONG')),
  },
  {
    id: 'jingle',
    group: 'melodies',
    basic: true,
    shape: 'command',
    args: { PIN: pinFor('output'), SONG: choices('jingle', ...JINGLES.map(({ id }) => id)) },
    code: (g) => play(g, g.field('SONG')),
  },
];
