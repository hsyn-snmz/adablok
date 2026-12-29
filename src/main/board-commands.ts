import { join } from 'node:path';
import { app, type BrowserWindow } from 'electron';
import { z } from 'zod';
import { BOARD_TYPES, controllerOf } from '@shared/circuit/board';
import type { DriverResult, UploadProgress, UploadResult } from '@shared/board-types';
import { handle, nothing } from './ipc';
import { BoardSearch } from './toolchain/board-search';
import { SerialConnection } from './toolchain/board-serial';
import type { Compiler } from './toolchain/compiler';
import type { SettingsStore } from './settings';
import { installDriver } from './toolchain/driver';
import { cliEnvironment, cliPath, searchTool, writeTool, type Tool, type ToolFolders } from './toolchain/paths';
import { SPEEDS, writeToBoard, writeToNano } from './toolchain/upload';

/** The search notices an unplugged board a moment after the upload fails. */
const NOTICE = 1200;

export function registerBoardCommands(
  getWindow: () => BrowserWindow | null,
  compiler: Compiler,
  folders: ToolFolders,
  settings: SettingsStore,
  /** Tests put a program in the place of the tools that need a real board. */
  stand?: (name: 'search' | 'write' | 'monitor' | 'driver') => Tool,
): void {
  const send = (channel: string, value: unknown) => {
    const window = getWindow();
    if (window && !window.isDestroyed()) window.webContents.send(channel, value);
  };
  const search = new BoardSearch(stand?.('search') ?? searchTool(folders), (boards) => send('board:list', boards));
  const serial = new SerialConnection(
    stand?.('monitor') ?? { file: cliPath(folders), args: [] },
    cliEnvironment(folders),
    (news) => send('board:serial', news),
  );
  app.on('will-quit', () => {
    search.stop();
    void serial.close();
  });

  const isPlugged = (port: string) => search.list().some((board) => board.port === port);
  const port = z.string().max(100).refine(isPlugged, 'Not a known board');

  handle('board:list', nothing, () => search.list());
  handle('board:openSerial', z.object({ port, speed: z.number().int().min(300).max(2_000_000) }), (input) =>
    serial.open(input.port, input.speed),
  );
  handle('board:closeSerial', nothing, () => serial.close());
  handle('board:sendSerial', z.string().max(200), (text) => serial.send(text));

  let writing = false;
  const progress = (value: UploadProgress) => send('board:progress', value);
  handle(
    'board:upload',
    z.object({ code: z.string().max(500_000), port: z.string().max(100), board: z.enum(BOARD_TYPES) }),
    async (input): Promise<UploadResult> => {
      if (writing) return { ok: false, problem: 'busy', detail: '' };
      writing = true;
      try {
        const { chip, flash } = controllerOf(input.board);
        progress({ step: 'preparing' });
        const compiled = await compiler.compile(input.code, 'upload', chip);
        if (!compiled.ok) return compiled;
        // The Uno and the Nano take the same program, but the room for it is not the same.
        if (compiled.flash.used > flash) return { ok: false, problem: 'tooLong', errors: [], detail: '' };
        if (!isPlugged(input.port)) return { ok: false, problem: 'gone', detail: '' };
        // The port has only room for one program.
        await serial.close();
        progress({ step: 'sending', part: 0 });
        const tool = stand?.('write') ?? writeTool(folders);
        const job = {
          port: input.port,
          hex: compiled.hex,
          onPart: (part: number) => progress({ step: 'sending', part }),
          isPlugged: async () => {
            await new Promise((resolve) => setTimeout(resolve, NOTICE));
            return isPlugged(input.port);
          },
        };
        if (input.board !== 'nano') return await writeToBoard(tool, job, SPEEDS[0], chip);
        const { nanoSpeed } = settings.get();
        const result = await writeToNano(tool, job, nanoSpeed);
        if (!result.ok) return result;
        if (result.speed !== nanoSpeed) settings.update({ nanoSpeed: result.speed });
        return { ok: true };
      } finally {
        writing = false;
      }
    },
  );

  let installing: Promise<DriverResult> | null = null;
  handle('board:installDriver', nothing, () => {
    // Tests never touch the drivers of the computer.
    if (stand) return 'installed' as const;
    installing ??= installDriver(join(folders.arduino, '..', 'drivers', 'ch340')).finally(() => (installing = null));
    return installing;
  });
}
