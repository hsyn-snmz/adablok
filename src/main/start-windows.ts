import { join } from 'node:path';
import { BrowserWindow, screen } from 'electron';
import { APP_NAME } from '@shared/app-identity';
import icon from '../../resources/icon.ico?asset';
import { APP_ORIGIN } from './protocol';
import { devServer, isTest, sealPage } from './window';

/** Tests see the picture of the start only when they say for how long, in milliseconds. */
const testTime = Number(process.env['ADABLOK_SPLASH'] ?? 0);
export const hasSplash = !isTest || testTime > 0;
/** The picture needs this long: cables, light and name. */
const SPLASH_TIME = isTest ? testTime : 3000;
/** The app opens after this time even when a page never says that it is ready. */
const LONGEST_START = 15_000;

/** A small window without a frame in the middle of the screen. */
function smallWindow(page: 'splash' | 'intro', width: number, height: number, parent?: BrowserWindow): BrowserWindow {
  const { workArea } = parent ? screen.getDisplayMatching(parent.getBounds()) : screen.getPrimaryDisplay();
  const size = { width: Math.min(width, workArea.width), height: Math.min(height, workArea.height) };
  const window = new BrowserWindow({
    ...size,
    x: workArea.x + Math.round((workArea.width - size.width) / 2),
    y: workArea.y + Math.round((workArea.height - size.height) / 2),
    ...(parent ? { parent, modal: true } : {}),
    frame: false,
    transparent: true,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    show: false,
    title: APP_NAME,
    icon,
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });
  window.setMenu(null);
  sealPage(window);
  window.once('ready-to-show', () => (isTest ? window.showInactive() : window.show()));
  void window.loadURL(`${devServer ?? APP_ORIGIN}/${page}.html`);
  return window;
}

/** Shows the picture of the start until the app is ready and the picture has played once. */
export async function showSplash(ready: Promise<void>): Promise<() => void> {
  const wait = (time: number) => new Promise<void>((done) => setTimeout(done, time));
  const splash = smallWindow('splash', 480, 480);
  const played = new Promise<void>((done) => splash.once('show', () => void wait(SPLASH_TIME).then(done)));
  const gone = new Promise<void>((done) => splash.once('closed', done));
  await Promise.race([Promise.all([ready, played]), gone.then(() => ready), wait(LONGEST_START)]);
  // The caller opens the next window first, so there is never a moment without one.
  return () => {
    if (!splash.isDestroyed()) splash.destroy();
  };
}

let intro: BrowserWindow | null = null;
let wantsTask = false;
export const introWindow = (): BrowserWindow | null => intro;

/** The introduction. Closing it in any way counts as having seen it. */
export function showIntro(onEnd: (firstTask: boolean) => void, parent?: BrowserWindow): void {
  if (intro) return intro.focus();
  wantsTask = false;
  intro = smallWindow('intro', 1000, 640, parent);
  intro.once('closed', () => {
    intro = null;
    onEnd(wantsTask);
  });
}
export function finishIntro(firstTask: boolean): void {
  wantsTask = firstTask;
  intro?.close();
}
