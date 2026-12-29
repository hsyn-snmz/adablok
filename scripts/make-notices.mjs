// Writes the licences of everything that comes with the app: node scripts/make-notices.mjs
// The npm packages are read from the lock file; the tools are the ones of scripts/fetch-tools.mjs.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DATA = 'tools/arduino/data/packages';
/** Name, licence, source and the files with the licence text. */
const TOOLS = [
  ['arduino-cli 1.6.1', 'GPL-3.0', 'https://github.com/arduino/arduino-cli/tree/v1.6.1', 'tools/arduino'],
  [
    'Arduino AVR Boards 1.8.8',
    'LGPL-2.1-or-later and GPL-2.0',
    'https://github.com/arduino/ArduinoCore-avr/tree/1.8.8',
  ],
  [
    'avr-gcc 7.3.0, binutils',
    'GPL-3.0-or-later (GCC with the Runtime Library Exception)',
    'https://github.com/arduino/toolchain-avr',
  ],
  ['avr-libc', 'BSD-3-Clause, text in each header file', 'https://github.com/avrdudes/avr-libc'],
  ['avrdude 8.0', 'GPL-2.0-or-later', 'https://github.com/arduino/avrdude-packing', `${DATA}/arduino/tools/avrdude`],
  ['arduinoOTA 1.3.0', 'GPL-2.0', 'https://github.com/arduino/arduinoOTA'],
  ['ctags 5.8 (Arduino)', 'GPL-2.0', 'https://github.com/arduino/ctags'],
  ['serial-discovery 1.5.2', 'GPL-3.0', 'https://github.com/arduino/serial-discovery'],
  ['serial-monitor 0.15.0', 'GPL-3.0', 'https://github.com/arduino/serial-monitor'],
  ['mdns-discovery 1.1.0', 'GPL-3.0', 'https://github.com/arduino/mdns-discovery'],
  ['dfu-discovery 0.1.2', 'GPL-3.0', 'https://github.com/arduino/dfu-discovery'],
  [
    'CH340 driver',
    'belongs to WCH, unchanged, not covered by the licence of this app',
    'https://www.wch-ic.com/downloads/CH341SER_ZIP.html',
  ],
];

const isLicence = (name) => /^(un)?licen[cs]e|^copying|^notice/i.test(name) && !/info/i.test(name);
/** Licence texts right in a folder, or in the folder of its version. */
function texts(folder) {
  if (!existsSync(folder)) return [];
  const entries = readdirSync(folder, { withFileTypes: true });
  const found = entries.filter((entry) => entry.isFile() && isLicence(entry.name));
  if (found.length > 0) return found.map(({ name }) => readFileSync(join(folder, name), 'utf8').trim());
  return entries.length === 1 && entries[0].isDirectory() ? texts(join(folder, entries[0].name)) : [];
}
const LINE = '='.repeat(80);
const part = (name, licence, source, folder) =>
  [LINE, name, `Licence: ${licence}`, `Source:  ${source}`, '', ...(folder ? texts(folder) : [])].join('\n');

const { packages } = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const npm = Object.entries(packages)
  .filter(([path, item]) => path && !item.dev && !item.optional && !item.devOptional)
  .map(([path, { version }]) => {
    const { name, license, repository, homepage } = JSON.parse(readFileSync(join(path, 'package.json'), 'utf8'));
    const source = (typeof repository === 'string' ? repository : repository?.url) ?? homepage ?? '';
    return part(`${name} ${version}`, license, source.replace(/^git\+/, ''), path);
  });

const libraries = 'tools/arduino/user/libraries';
if (!existsSync(libraries)) throw new Error('Run "npm run fetch-tools" first.');
const arduino = readdirSync(libraries).map((folder) => {
  const about = readFileSync(join(libraries, folder, 'library.properties'), 'utf8');
  const of = (key) => new RegExp(`^${key}=(.*)$`, 'm').exec(about)?.[1]?.trim() ?? '';
  return part(
    `${of('name')} ${of('version')} (Arduino library)`,
    texts(join(libraries, folder)).length > 0 ? 'see below' : 'LGPL-2.1-or-later, see its source files',
    of('url'),
    join(libraries, folder),
  );
});

const intro = `Adablok is free software under the GNU General Public License 3.0, see LICENSE.txt.
Its source code: https://github.com/hsyn-snmz/adablok

It comes with the programs and libraries below. They belong to their authors and keep their own licences.
Electron and Chromium: see LICENSE.electron.txt and LICENSES.chromium.html.
The Arduino tools and libraries are unchanged and lie in resources/tools with their source code or a link to it here.
If a link no longer works, write to hsyn_snmz@windowslive.com for the source code of the GPL and LGPL parts.
`;
mkdirSync('out', { recursive: true });
writeFileSync(
  'out/THIRD-PARTY-LICENSES.txt',
  [intro, ...TOOLS.map((item) => part(...item)), ...arduino, ...npm].join('\n\n').replace(/\r?\n/g, '\r\n'),
);
console.log(`${TOOLS.length} tools, ${arduino.length} Arduino libraries, ${npm.length} npm packages`);
