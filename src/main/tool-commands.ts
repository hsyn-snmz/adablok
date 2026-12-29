import { existsSync } from 'node:fs';
import { basename, join } from 'node:path';
import { app, dialog, type BrowserWindow } from 'electron';
import { z } from 'zod';
import { BOARD_TYPES, controllerOf } from '@shared/circuit/board';
import type { CompileResult, ExportResult } from '@shared/compile-types';
import { projectSchema } from '@shared/project-schema';
import { handle, nothing } from './ipc';
import type { SettingsStore } from './settings';
import { registerBoardCommands } from './board-commands';
import { Compiler } from './toolchain/compiler';
import { freeFolder, sketchName, writeSketch } from './toolchain/export';

const code = z.string().max(500_000);
const board = z.enum(BOARD_TYPES);

export function registerToolCommands(
  getWindow: () => BrowserWindow | null,
  settings: SettingsStore,
  testing: boolean,
): void {
  const folders = {
    arduino: join(app.isPackaged ? process.resourcesPath : app.getAppPath(), 'tools', 'arduino'),
    work: join(app.getPath('userData'), 'build'),
  };
  const compiler = new Compiler(folders);
  const fake = testing ? process.env['ADABLOK_FAKE_BOARD'] : undefined;
  registerBoardCommands(
    getWindow,
    compiler,
    folders,
    settings,
    fake ? (name) => ({ file: process.env['ADABLOK_NODE'] ?? 'node', args: [fake, name] }) : undefined,
  );
  app.on('will-quit', () => compiler.cancel());

  handle(
    'tools:compile',
    z.object({ code, kind: z.enum(['simulation', 'upload']), board }),
    async (input): Promise<CompileResult> => {
      const result = await compiler.compile(input.code, input.kind, controllerOf(input.board).chip);
      if (!result.ok) return result;
      const { hex, debug, flash, memory } = result;
      return { ok: true, hex, debug, flash, memory };
    },
  );
  handle('tools:cancel', nothing, () => compiler.cancel());

  // The chosen place is remembered here, so the interface never handles paths.
  let place: string | null = null;
  const text = z.string().max(4000);
  const input = z.object({
    name: projectSchema.shape.name,
    code,
    board,
    mode: z.enum(['ask', 'replace', 'rename']),
    texts: z.object({ readmeName: z.string().regex(/^[\p{L}\d _-]{1,40}$/u), readme: text, readmeWithLibraries: text }),
  });
  handle('tools:export', input, async (wanted): Promise<ExportResult> => {
    // The compiler knows exactly which libraries the sketch needs.
    const compiled = await compiler.compile(wanted.code, 'upload', controllerOf(wanted.board).chip);
    if (!compiled.ok) return compiled;
    const window = getWindow();
    if (wanted.mode === 'ask' || !place) {
      if (!window) return { state: 'cancelled' };
      const { filePaths } = await dialog.showOpenDialog(window, {
        defaultPath: app.getPath('documents'),
        properties: ['openDirectory', 'createDirectory'],
      });
      if (!filePaths[0]) return { state: 'cancelled' };
      place = filePaths[0];
    }
    let folder = join(place, sketchName(wanted.name));
    if (existsSync(folder)) {
      if (wanted.mode === 'ask') return { state: 'exists', name: basename(folder) };
      if (wanted.mode === 'rename') folder = freeFolder(folder);
    }
    writeSketch(folder, wanted.code, compiled.libraries, wanted.texts);
    return { state: 'saved', name: basename(folder) };
  });
}
