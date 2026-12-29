// Downloads the Arduino tools, libraries and the CH340 driver that the app bundles.
// Every file has a fixed version and a SHA-256 checksum; the script stops at the first mismatch.
//
// Usage: node scripts/fetch-tools.mjs [target folder]   (default: tools)
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.platform !== 'win32') {
  console.error('Only the Windows tools are described here so far.');
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(process.argv[2] ?? join(here, '..', 'tools'));
if (existsSync(join(target, 'arduino'))) {
  console.error(`${join(target, 'arduino')} already exists. Delete it first or give another target folder.`);
  process.exit(1);
}

const indexText = readFileSync(join(here, 'arduino-package-index.json'), 'utf8');
const index = JSON.parse(indexText);
const LIBRARIES = 'https://downloads.arduino.cc/libraries/github.com';

/** @type {{ url: string, sha256: string, to: string, file?: string, keep?: string }[]} */
const downloads = [
  {
    url: 'https://github.com/arduino/arduino-cli/releases/download/v1.6.1/arduino-cli_1.6.1_Windows_64bit.zip',
    sha256: 'af2575009a30a0e7963985322857c8ec2439f8ed026c06f293219ee314f99d87',
    to: 'arduino',
  },
];

for (const pack of index.packages) {
  for (const platform of pack.platforms) {
    downloads.push({
      url: platform.url,
      sha256: platform.checksum.replace('SHA-256:', ''),
      to: `arduino/data/packages/${pack.name}/hardware/${platform.architecture}/${platform.version}`,
    });
  }
  for (const tool of pack.tools) {
    const system =
      tool.systems.find((s) => s.host === 'x86_64-mingw32') ?? tool.systems.find((s) => s.host === 'i686-mingw32');
    downloads.push({
      url: system.url,
      sha256: system.checksum.replace('SHA-256:', ''),
      to: `arduino/data/packages/${pack.name}/tools/${tool.name}/${tool.version}`,
    });
  }
}

for (const [path, sha256] of [
  ['arduino-libraries/Servo-1.3.0', 'd25b0d77f10a810d24876c570410f32cc3129f9cc3d0370c861a278b969b4b38'],
  ['arduino-libraries/LiquidCrystal-1.0.7', 'f7b14c42afbbdcfbe66073e6ef1e4cbaa03f5d11f52f9ab91c916b6ccac38434'],
  ['duinoWitchery/hd44780-1.3.2', 'c1408b8129a225fa4e2f3e2e3bef709c1f98ca53dadedfcc9b071f083e504f89'],
  ['adafruit/DHT_sensor_library-1.4.7', '5c5d3881b49840c7be98cc0848a48930bbac364fadc7edb7965fe98f9bb1463f'],
  ['adafruit/Adafruit_Unified_Sensor-1.2.0', '2b4467f2bfc6f03bf18b9e398d439d52a863bfc0320b6df1d003f4d08b9ac4b8'],
  ['z3t0/IRremote-4.7.1', '33d7630e883cc60088b8d81f4fd1129b72bf14894edd56ec3ddbed998b3d4ce1'],
  ['avishorp/TM1637-1.2.0', 'ece036479f5d983d1656ff0a1b1d750a1289e231db6dfec8939473185bf80eb1'],
  ['adafruit/Adafruit_TCS34725-1.4.4', '95d281f847b9837955b330253ea25bc913f807206e65bb2ad43f0ae1f14c486e'],
  ['adafruit/Adafruit_BusIO-1.17.4', 'c7bab1b6c6eee64b50964c8e149b795719a01f1d9dfcdcef170b35daa696349b'],
  ['adafruit/Adafruit_NeoPixel-1.16.0', '47658fbaff512756d80e243601b463cb1c2585377a4328af84d5d66bf8f08380'],
  ['arduino-libraries/Stepper-1.1.3', '85e91305a7c2a853ce9201d8261f150241be8c840d05a9adaff78412dcf66f7e'],
  ['Chris--A/Keypad-3.1.1', '816e366073a7ca0353b962a973ba3a7c6852f73f8cc2ccb8a6c5223807e5faf5'],
]) {
  const name = path.split('/')[1].replace(/-[^-]+$/, '');
  downloads.push({ url: `${LIBRARIES}/${path}.zip`, sha256, to: `arduino/user/libraries/${name}` });
}

downloads.push({
  url: 'https://www.wch-ic.com/download/file?id=5',
  sha256: '59967d9ce371d0bf3df02dec0b66c8dfbf9ca576da0572ff4404148a7c381807',
  file: 'CH341SER.zip',
  to: 'drivers/ch340',
  keep: 'WIN 1X',
});

/** Finds a folder by name anywhere below `root`. */
function findFolder(root, name) {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(root, entry.name);
    if (entry.name === name) return path;
    const nested = findFolder(path, name);
    if (nested) return nested;
  }
  return undefined;
}

// The tar that comes with Windows also reads zip and bz2 files.
const tar = join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe');
const work = mkdtempSync(join(tmpdir(), 'fetch-tools-'));
try {
  // Download a few files at a time, then unpack them one after the other.
  const queue = [...downloads.entries()];
  const files = [];
  const download = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [i, item] = next;
      const file = item.file ?? item.url.split('/').pop();
      const response = await fetch(item.url);
      if (!response.ok) throw new Error(`${item.url}: HTTP ${response.status}`);
      const data = Buffer.from(await response.arrayBuffer());
      const actual = createHash('sha256').update(data).digest('hex');
      if (actual !== item.sha256) throw new Error(`${file}: checksum is ${actual}, expected ${item.sha256}`);
      writeFileSync(join(work, file), data);
      files[i] = file;
      console.log(`Downloaded ${file}`);
    }
  };
  await Promise.all(Array.from({ length: 5 }, download));

  for (const [i, item] of downloads.entries()) {
    const file = files[i];
    const box = join(work, String(i));
    mkdirSync(box);
    execFileSync(tar, ['-xf', join(work, file), '-C', box]);

    // Most archives hold a single folder; its content is what we want.
    let source = box;
    const entries = readdirSync(box, { withFileTypes: true });
    if (item.keep) {
      source = findFolder(box, item.keep);
      if (!source) throw new Error(`${file}: folder "${item.keep}" not found`);
    } else if (entries.length === 1 && entries[0].isDirectory()) {
      source = join(box, entries[0].name);
    }
    cpSync(source, join(target, item.to), { recursive: true });
  }
  // arduino-cli wants these files, otherwise it tries to download them.
  const data = join(target, 'arduino', 'data');
  writeFileSync(join(data, 'package_index.json'), indexText);
  writeFileSync(join(data, 'library_index.json'), '{"libraries":[]}\n');
  writeFileSync(join(data, 'packages/arduino/hardware/avr/1.8.8/installed.json'), indexText);

  // On its first run arduino-cli rewrites installed.json and fails, so that run happens here and not in the app.
  // inventory.yaml holds an id of this computer and must not be shared.
  const env = {
    ...process.env,
    ARDUINO_DIRECTORIES_DATA: data,
    ARDUINO_DIRECTORIES_USER: join(target, 'arduino', 'user'),
    ARDUINO_DIRECTORIES_DOWNLOADS: join(work, 'downloads'),
  };
  const cli = join(target, 'arduino', 'arduino-cli.exe');
  spawnSync(cli, ['core', 'list'], { env });
  rmSync(join(data, 'inventory.yaml'), { force: true });
  const cores = execFileSync(cli, ['core', 'list'], { env, encoding: 'utf8' });
  if (!cores.includes('arduino:avr')) throw new Error(`The board package was not recognised:\n${cores}`);
  rmSync(join(data, 'inventory.yaml'), { force: true });
  console.log(`Done: ${target}`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
