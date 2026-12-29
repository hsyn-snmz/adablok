/** One note: hertz and how long it lasts, counted in the unit of its song. */
export type Note = readonly [hertz: number, length: number];
export interface Song {
  id: string;
  /** Milliseconds of the length 1. */
  unit: number;
  notes: readonly Note[];
}

const HERTZ: Record<string, number> = {
  C4: 262,
  D4: 294,
  E4: 330,
  F4: 349,
  G4: 392,
  'G#4': 415,
  A4: 440,
  B4: 494,
  C5: 523,
  D5: 587,
  'D#5': 622,
  E5: 659,
  F5: 698,
  G5: 784,
};
/** `C4` lasts 1, `C4*3` lasts 3. There are no rests: a note simply lasts longer. */
const read = (text: string): Note[] =>
  text
    .trim()
    .split(/\s+/)
    .map((item) => {
      const [name, length = '1'] = item.split('*') as [string, string?];
      return [HERTZ[name]!, Number(length)];
    });
const song = (id: string, unit: number, text: string): Song => ({ id, unit, notes: read(text) });

/** Tunes that belong to everybody: folk songs and works of composers who died long ago. */
export const SONGS: readonly Song[] = [
  song(
    'birthday',
    125,
    `G4*3 G4 A4*4 G4*4 C5*4 B4*8  G4*3 G4 A4*4 G4*4 D5*4 C5*8
     G4*3 G4 G5*4 E5*4 C5*4 B4*4 A4*8  F5*3 F5 E5*4 C5*4 D5*4 C5*8`,
  ),
  song(
    'twinkle',
    300,
    `C4 C4 G4 G4 A4 A4 G4*2  F4 F4 E4 E4 D4 D4 C4*2  G4 G4 F4 F4 E4 E4 D4*2
     G4 G4 F4 F4 E4 E4 D4*2  C4 C4 G4 G4 A4 A4 G4*2  F4 F4 E4 E4 D4 D4 C4*2`,
  ),
  song(
    'ode',
    200,
    `E4*2 E4*2 F4*2 G4*2 G4*2 F4*2 E4*2 D4*2 C4*2 C4*2 D4*2 E4*2 E4*3 D4 D4*4
     E4*2 E4*2 F4*2 G4*2 G4*2 F4*2 E4*2 D4*2 C4*2 C4*2 D4*2 E4*2 D4*3 C4 C4*4`,
  ),
  song(
    'elise',
    150,
    `E5 D#5 E5 D#5 E5 B4 D5 C5 A4*3 C4 E4 A4 B4*3 E4 G#4 B4 C5*3 E4
     E5 D#5 E5 D#5 E5 B4 D5 C5 A4*3 C4 E4 A4 B4*3 E4 C5 B4 A4*6`,
  ),
  song(
    'katibim',
    150,
    `A4*3 E5 E5*2 E5*2 F5 E5 F5 G5 E5*2 E5*2 D5*3 D5 C5*2 D5*2 E5 F5 E5 D5 C5 B4 A4*2
     A4*3 B4 C5*2 D5*2 E5 F5 E5 D5 C5 B4 A4*2 B4 D5 C5 B4 B4 A4 A4 G#4 A4*8`,
  ),
  song(
    'jingleBells',
    150,
    `E4*2 E4*2 E4*4 E4*2 E4*2 E4*4 E4*2 G4*2 C4*3 D4 E4*8
     F4*2 F4*2 F4*3 F4 F4*2 E4*2 E4*2 E4 E4 G4*2 G4*2 F4*2 D4*2 C4*8`,
  ),
  song(
    'frere',
    200,
    `G4*2 A4*2 B4*2 G4*2 G4*2 A4*2 B4*2 G4*2 B4*2 C5*2 D5*4 B4*2 C5*2 D5*4
     D5 E5 D5 C5 B4*2 G4*2 D5 E5 D5 C5 B4*2 G4*2 G4*2 D4*2 G4*4 G4*2 D4*2 G4*4`,
  ),
  song(
    'lullaby',
    250,
    `E4 E4 G4*3 E4 E4*2 G4*4 E4 G4 C5*2 B4*3 A4 A4*2 G4*2
     D4 E4 F4*2 D4*2 D4 E4 F4*4 D4 F4 B4 A4 G4*2 B4*2 C5*4`,
  ),
];

/** Short sounds for games and alarms, made for this app. */
export const JINGLES: readonly Song[] = [
  song('win', 120, 'C5 E5 G5*2 E5 G5*4'),
  song('lose', 130, 'G4*2 F4*2 E4*2 C4*6'),
  song('doorbell', 150, 'E5*3 C5*6'),
  song('siren', 400, 'A4 D5 A4 D5 A4 D5'),
];

export const songOf = (id: string): Song => [...SONGS, ...JINGLES].find((item) => item.id === id)!;
/** The sound stops a little before the next note, so that two equal notes stay apart. */
export const soundTime = (time: number): number => Math.floor(time * 0.9);
