import { join } from 'node:path';
import { app, BrowserWindow } from 'electron';
import { z } from 'zod';
import { APP_NAME } from '@shared/app-identity';
import { settingsPatchSchema } from '@shared/settings-schema';
import { handle, nothing, registerWindowCommands } from './ipc';
import { takeOverOldName } from './old-name';
import { registerAppScheme, setUpProtocol } from './protocol';
import { registerProjectCommands } from './project-commands';
import { SettingsStore } from './settings';
import { finishIntro, hasSplash, introWindow, showIntro, showSplash } from './start-windows';
import { registerToolCommands } from './tool-commands';
import { createWindow, devServer, isTest } from './window';

// Tests use their own folder so they never touch real settings.
const testData = isTest ? process.env['ADABLOK_USER_DATA'] : undefined;
if (testData) app.setPath('userData', testData);

registerAppScheme();
let window: BrowserWindow | null = null;

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const target = introWindow() ?? window;
    if (!target?.isVisible() && !target?.isMinimized()) return;
    if (target.isMinimized()) target.restore();
    target.focus();
  });
  app.on('window-all-closed', () => app.quit());
  void app.whenReady().then(start);
}

async function start(): Promise<void> {
  setUpProtocol(devServer);
  const projects = testData
    ? (process.env['ADABLOK_PROJECTS'] ?? join(testData, 'projects'))
    : join(app.getPath('documents'), APP_NAME);
  if (!testData)
    takeOverOldName({
      documents: app.getPath('documents'),
      projects,
      appData: app.getPath('appData'),
      userData: app.getPath('userData'),
    });
  const settings = new SettingsStore(join(app.getPath('userData'), 'settings.json'));

  handle('app:info', nothing, () => ({ version: app.getVersion(), systemLanguage: app.getLocale() }));
  registerWindowCommands(() => window);
  handle('settings:get', nothing, () => settings.get());
  handle('settings:update', settingsPatchSchema, (patch) => settings.update(patch));

  registerProjectCommands(() => window, projects, testData !== undefined);
  registerToolCommands(() => window, settings, testData !== undefined);

  /** The window of the app may have been closed in the meantime. */
  const introEnded = (firstTask: boolean) => {
    settings.update({ introSeen: true });
    if (window && !window.isDestroyed()) window.webContents.send('app:introEnded', firstTask);
  };
  handle('app:showIntro', nothing, () => showIntro(introEnded, window ?? undefined));
  handle('app:finishIntro', z.boolean(), finishIntro);

  const main = createWindow();
  window = main.window;
  waitForSave(window);
  window.on('closed', () => (window = null));
  const closeSplash = hasSplash ? await showSplash(main.ready) : () => undefined;
  await main.ready;
  if (settings.get().introSeen) main.show();
  else
    showIntro((firstTask) => {
      introEnded(firstTask);
      main.show();
    });
  closeSplash();
}

/** Closing waits until the interface has written the last changes, but never longer than three seconds. */
function waitForSave(target: BrowserWindow): void {
  let ready = false;
  const close = () => {
    ready = true;
    if (!target.isDestroyed()) target.close();
  };
  target.on('close', (event) => {
    if (ready) return;
    event.preventDefault();
    target.webContents.send('app:beforeClose');
    setTimeout(close, 3000);
  });
  target.webContents.on('render-process-gone', close);
  handle('app:readyToClose', nothing, close);
}
