import { ipcMain, type BrowserWindow } from 'electron';
import { z, type ZodType } from 'zod';
import { APP_ORIGIN } from './protocol';
import { devServer } from './window';

const allowedOrigin = devServer ? new URL(devServer).origin : APP_ORIGIN;

/** Registers one command. The input is checked before the command sees it. */
export function handle<Input, Output>(
  channel: string,
  input: ZodType<Input>,
  run: (input: Input) => Output | Promise<Output>,
): void {
  ipcMain.handle(channel, (event, value: unknown) => {
    const sender = event.senderFrame?.url ?? '';
    if (!sender.startsWith(`${allowedOrigin}/`)) throw new Error('Unknown sender');
    return run(input.parse(value));
  });
}

export const nothing = z.undefined();

export function registerWindowCommands(getWindow: () => BrowserWindow | null): void {
  handle('window:minimize', nothing, () => getWindow()?.minimize());
  handle('window:toggleMaximize', nothing, () => {
    const window = getWindow();
    if (window?.isMaximized()) window.unmaximize();
    else window?.maximize();
  });
  handle('window:close', nothing, () => getWindow()?.close());
  handle('window:isMaximized', nothing, () => getWindow()?.isMaximized() ?? false);
}
