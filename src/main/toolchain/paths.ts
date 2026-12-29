import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export interface ToolFolders {
  /** `tools/arduino`: arduino-cli, the board files and the libraries. Never written to by the app. */
  arduino: string;
  /** Sketches and compiler output; emptied when the app starts. */
  work: string;
}

/** A program with the arguments that always come first. */
export interface Tool {
  file: string;
  args: string[];
  folder?: string;
}

export const cliPath = ({ arduino }: ToolFolders) =>
  join(arduino, process.platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli');

/** Temporary files of the compiler. */
export const tempFolder = ({ work }: ToolFolders) => join(work, 'temp');

/**
 * Settings that make arduino-cli use only the bundled files. The temporary folder is our own: ctags ends without
 * a word when another one, for example of the Arduino IDE, works in the same folder at the same moment.
 */
export const cliEnvironment = ({ arduino, work }: ToolFolders): NodeJS.ProcessEnv => ({
  ...process.env,
  TMP: tempFolder({ arduino, work }),
  TEMP: tempFolder({ arduino, work }),
  TMPDIR: tempFolder({ arduino, work }),
  ARDUINO_DIRECTORIES_DATA: join(arduino, 'data'),
  ARDUINO_DIRECTORIES_USER: join(arduino, 'user'),
  ARDUINO_DIRECTORIES_DOWNLOADS: join(work, 'downloads'),
  ARDUINO_BUILD_CACHE_PATH: join(work, 'cache'),
  ARDUINO_UPDATER_ENABLE_NOTIFICATION: 'false',
});

const exe = (name: string) => (process.platform === 'win32' ? `${name}.exe` : name);

/** Folder of a bundled tool; there is one version of each. */
function toolFolder({ arduino }: ToolFolders, maker: string, name: string): string {
  const folder = join(arduino, 'data', 'packages', maker, 'tools', name);
  return join(folder, (existsSync(folder) && readdirSync(folder)[0]) || 'missing');
}
export const searchTool = (folders: ToolFolders): Tool => ({
  file: join(toolFolder(folders, 'builtin', 'serial-discovery'), exe('serial-discovery')),
  args: [],
});
/** It runs in the folder of its settings file, so no path with special letters is handed over. */
export function writeTool(folders: ToolFolders): Tool {
  const folder = toolFolder(folders, 'arduino', 'avrdude');
  return { file: join(folder, 'bin', exe('avrdude')), args: ['-C', 'avrdude.conf'], folder: join(folder, 'etc') };
}
