import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { Compiled } from './compiler';

/** Name for the folder and the sketch: Arduino accepts English letters, numbers and underscores. */
export function sketchName(project: string): string {
  const name = project
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
  return name || 'sketch';
}

export interface SketchTexts {
  /** Name and content of the text file. `{libraries}` stands for the list of libraries. */
  readmeName: string;
  readme: string;
  readmeWithLibraries: string;
}

/** Writes a folder that the Arduino IDE opens. Files the user has added to it stay. */
export function writeSketch(folder: string, code: string, libraries: Compiled['libraries'], texts: SketchTexts): void {
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, `${basename(folder)}.ino`), code, 'utf8');
  for (const library of libraries) {
    cpSync(library.folder, join(folder, 'libraries', basename(library.folder)), { recursive: true });
  }
  const list = libraries.map((library) => `- ${library.name}`).join('\n');
  const readme = libraries.length > 0 ? texts.readmeWithLibraries.replace('{libraries}', list) : texts.readme;
  // Windows Notepad of older systems needs these line ends.
  writeFileSync(join(folder, `${texts.readmeName}.txt`), `${readme}\n`.replace(/\r?\n/g, '\r\n'), 'utf8');
}

export function freeFolder(folder: string): string {
  for (let number = 2; ; number++) if (!existsSync(`${folder}_${number}`)) return `${folder}_${number}`;
}
