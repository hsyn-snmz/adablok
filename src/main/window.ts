import { join } from 'node:path';
import { app, BrowserWindow, screen } from 'electron';
import { APP_NAME } from '@shared/app-identity';
import icon from '../../resources/icon.ico?asset';
import { readJsonFile, writeFileSafely } from './json-file';
import { APP_ORIGIN } from './protocol';
import { fitWindow, windowStateSchema, zoomFor, type WindowState } from './window-state';

const statePath = () => join(app.getPath('userData'), 'window.json');

/** The app tests start the app with their own folder. */
export const isTest = !app.isPackaged && process.env['ADABLOK_USER_DATA'] !== undefined;
export const devServer = app.isPackaged ? undefined : process.env['ELECTRON_RENDERER_URL'];

/** A window shows only the pages of the app. */
export function sealPage(window: BrowserWindow): void {
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => event.preventDefault());
  window.webContents.on('will-attach-webview', (event) => event.preventDefault());
}

/** Makes the window of the app. It stays hidden until `show`; `ready` ends when it has something to show. */
export function createWindow(): { window: BrowserWindow; ready: Promise<void>; show: () => void } {
  const saved = readJsonFile<WindowState | null>(statePath(), windowStateSchema.nullable(), () => null);
  const { minWidth, minHeight, ...bounds } = fitWindow(
    saved,
    screen.getAllDisplays().map((display) => display.workArea),
    screen.getPrimaryDisplay().workArea,
  );

  const window = new BrowserWindow({
    ...bounds,
    minWidth,
    minHeight,
    frame: false,
    show: false,
    backgroundColor: '#CBE4FF',
    title: APP_NAME,
    icon,
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // The simulation keeps running when another window covers this one.
      backgroundThrottling: false,
    },
  });
  window.setMenu(null);

  const applyZoom = () => {
    const [width = 0, height = 0] = window.getContentSize();
    if (width > 0 && height > 0) window.webContents.setZoomFactor(zoomFor(width, height));
  };
  const sendMaximized = () => window.webContents.send('window:maximized', window.isMaximized());
  window.on('resize', applyZoom);
  window.on('maximize', sendMaximized);
  window.on('unmaximize', sendMaximized);
  window.webContents.on('did-finish-load', applyZoom);
  const ready = new Promise<void>((done) => window.once('ready-to-show', () => done()));
  const show = () => {
    if (window.isDestroyed()) return;
    // The small windows of the start share the zoom of this one.
    applyZoom();
    if (saved?.maximized) window.maximize();
    // Test windows must not take the keyboard away from the person at the computer.
    if (isTest) window.showInactive();
    else window.show();
  };
  window.on('close', () => {
    const state: WindowState = { ...window.getNormalBounds(), maximized: window.isMaximized() };
    try {
      writeFileSafely(statePath(), JSON.stringify(state));
    } catch {
      // Only the window position is lost.
    }
  });

  sealPage(window);
  void window.loadURL(devServer ?? `${APP_ORIGIN}/index.html`);
  return { window, ready, show };
}
