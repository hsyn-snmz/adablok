// Writes the licences of everything in the built page, run by "npm run site".
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LINE = '='.repeat(80);
const { packages } = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const parts = Object.entries(packages)
  .filter(([path, item]) => path && !item.dev && !item.optional && !item.devOptional && existsSync(path))
  .map(([path, { version }]) => {
    const { name, license } = JSON.parse(readFileSync(join(path, 'package.json'), 'utf8'));
    const files = readdirSync(path).filter((file) => /^(un)?licen[cs]e|^copying|^notice/i.test(file));
    const texts = files.map((file) => readFileSync(join(path, file), 'utf8').trim());
    return [LINE, `${name} ${version}`, `Licence: ${license}`, '', ...texts].join('\n');
  });
const intro = `This page is part of Adablok, free software under the GNU General Public License 3.0.
Source code of the page and the app: https://github.com/hsyn-snmz/adablok

The programs that run in its simulation were compiled with the Arduino AVR core 1.8.8 and Arduino libraries.
Their source code and licences: https://github.com/arduino/ArduinoCore-avr/tree/1.8.8 and
scripts/fetch-tools.mjs in the source code above, which names every library and its version.

The page uses these packages. They belong to their authors and keep their own licences.`;
writeFileSync('out/site/licences.txt', [intro, ...parts].join('\n\n'));
writeFileSync('out/site/.nojekyll', '');
console.log(`licences of ${parts.length} packages`);
