import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { app, dialog, shell, type BrowserWindow } from 'electron';
import { z } from 'zod';
import { APP_NAME, OLD_NAME, PROJECT_EXTENSION } from '@shared/app-identity';
import { safeFileName } from '@shared/file-names';
import type { ProjectAnswer, ProjectResult } from '@shared/ipc-types';
import { projectSchema } from '@shared/project-schema';
import { handle, nothing } from './ipc';
import { ProjectStore } from './projects';

const projectText = z
  .string()
  .max(20 * 1024 * 1024)
  .transform((text) => JSON.parse(text) as unknown)
  .pipe(projectSchema);
const answer = (result: ProjectResult): ProjectAnswer =>
  result.ok ? { ok: true, project: JSON.stringify(result.project) } : result;

export function registerProjectCommands(getWindow: () => BrowserWindow | null, folder: string, isTest: boolean): void {
  const store = new ProjectStore(folder, join(app.getPath('userData'), 'backups'), async (path) => {
    // Tests must not fill the recycle bin of the computer.
    if (isTest) rmSync(path);
    else await shell.trashItem(path);
  });
  const id = z.uuid();
  const filters = [{ name: APP_NAME, extensions: [PROJECT_EXTENSION] }];

  handle('projects:list', nothing, () => store.list());
  handle('projects:create', projectText, (project) => answer(store.create(project)));
  handle('projects:open', id, (value) => answer(store.open(value)));
  handle('projects:save', projectText, (project) => store.save(project));
  handle('projects:rename', z.object({ id, name: projectSchema.shape.name }), (value) =>
    store.rename(value.id, value.name),
  );
  handle('projects:duplicate', id, (value) => answer(store.duplicate(value)));
  handle('projects:remove', id, (value) => store.remove(value));
  handle('projects:openFile', nothing, async () => {
    const window = getWindow();
    if (!window) return null;
    const { filePaths } = await dialog.showOpenDialog(window, {
      filters: [{ name: APP_NAME, extensions: [PROJECT_EXTENSION, OLD_NAME] }],
      properties: ['openFile'],
    });
    return filePaths[0] ? answer(store.importFile(filePaths[0])) : null;
  });
  handle('projects:saveFile', id, async (value) => {
    const window = getWindow();
    const project = store.open(value);
    if (!window || !project.ok) return false;
    const defaultPath = join(app.getPath('documents'), `${safeFileName(project.project.name)}.${PROJECT_EXTENSION}`);
    const { filePath } = await dialog.showSaveDialog(window, { filters, defaultPath });
    if (filePath) store.exportFile(value, filePath);
    return Boolean(filePath);
  });
  const PNG = [0x89, 0x50, 0x4e, 0x47];
  const png = z
    .instanceof(Uint8Array)
    .refine((data) => data.length < 60 * 1024 * 1024 && PNG.every((byte, index) => data[index] === byte));
  handle('projects:savePicture', z.object({ name: projectSchema.shape.name, png }), async (value) => {
    const window = getWindow();
    if (!window) return false;
    const defaultPath = join(app.getPath('pictures'), `${safeFileName(value.name)}.png`);
    const { filePath } = await dialog.showSaveDialog(window, {
      filters: [{ name: 'PNG', extensions: ['png'] }],
      defaultPath,
    });
    if (filePath) writeFileSync(filePath, value.png);
    return Boolean(filePath);
  });
}
