import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { OLD_NAME, PROJECT_EXTENSION } from '@shared/app-identity';

/**
 * Copies files saved under the old name of the app into a folder that does not exist yet. The old folder stays as
 * it is. The new one appears only when everything is copied, so a crash in between just starts over.
 */
export function copyOldFiles(from: string, to: string, wanted: (file: string) => boolean): void {
  if (!existsSync(from) || existsSync(to)) return;
  const unfinished = `${to}.copying`;
  try {
    rmSync(unfinished, { recursive: true, force: true });
    mkdirSync(unfinished, { recursive: true });
    for (const file of readdirSync(from)) {
      const source = join(from, file);
      const { atime, mtime, isFile } = fileTimes(source);
      if (!isFile || !wanted(file)) continue;
      const target = join(unfinished, file.replace(`.${OLD_NAME}`, `.${PROJECT_EXTENSION}`));
      copyFileSync(source, target);
      utimesSync(target, atime, mtime);
    }
    renameSync(unfinished, to);
  } catch {
    // The app still starts; the old files are untouched and the next start tries again.
    rmSync(unfinished, { recursive: true, force: true });
  }
}

function fileTimes(path: string): { atime: Date; mtime: Date; isFile: boolean } {
  const state = statSync(path);
  return { atime: state.atime, mtime: state.mtime, isFile: state.isFile() };
}

/** Projects, their backups and the settings of the time before the app got its final name. */
export function takeOverOldName(folders: { documents: string; projects: string; appData: string; userData: string }) {
  const old = join(folders.appData, OLD_NAME);
  copyOldFiles(join(folders.documents, OLD_NAME), folders.projects, (file) => file.endsWith(`.${OLD_NAME}`));
  copyOldFiles(join(old, 'backups'), join(folders.userData, 'backups'), (file) => file.endsWith(`.${OLD_NAME}.bak`));
  for (const file of ['settings.json', 'window.json']) {
    const target = join(folders.userData, file);
    try {
      if (existsSync(join(old, file)) && !existsSync(target)) copyFileSync(join(old, file), target);
    } catch {
      // Without it the app starts with its first settings.
    }
  }
}
