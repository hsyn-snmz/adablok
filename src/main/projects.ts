import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { PROJECT_EXTENSION } from '@shared/app-identity';
import { safeFileName, uniqueName } from '@shared/file-names';
import type { ProjectResult, SavedState } from '@shared/ipc-types';
import { parseProject, ProjectError } from '@shared/migrations';
import type { Project, ProjectSummary } from '@shared/project-schema';
import { writeFileSafely } from './json-file';

const MAX_FILE_SIZE = 20 * 1024 * 1024;

/** Keeps every project as one file in the projects folder. The interface knows projects only by their id. */
export class ProjectStore {
  private readonly files = new Map<string, string>();

  constructor(
    private readonly folder: string,
    /** The last good version of each project is kept here, out of the user's sight. */
    private readonly backups: string,
    private readonly moveToTrash: (path: string) => Promise<void>,
  ) {}

  private path = (name: string) => join(this.folder, `${safeFileName(name)}.${PROJECT_EXTENSION}`);
  private backup = (id: string) => join(this.backups, `${id}.${PROJECT_EXTENSION}.bak`);

  private read(path: string): Project {
    if (statSync(path).size > MAX_FILE_SIZE) throw new ProjectError('damaged');
    return parseProject(readFileSync(path, 'utf8'));
  }

  list(): ProjectSummary[] {
    this.files.clear();
    if (!existsSync(this.folder)) return [];
    const projects: ProjectSummary[] = [];
    for (const file of readdirSync(this.folder)) {
      if (!file.endsWith(`.${PROJECT_EXTENSION}`)) continue;
      const path = join(this.folder, file);
      try {
        const { blocks: _blocks, ...project } = this.readOrRestore(path);
        // A copy made in the file explorer has the same id as the original.
        if (this.files.has(project.id)) {
          const copy = { ...this.read(path), id: randomUUID() };
          writeFileSafely(path, JSON.stringify(copy));
          project.id = copy.id;
        }
        // The name follows the file when someone renamed it in the file explorer.
        const stem = file.slice(0, -PROJECT_EXTENSION.length - 1);
        if (safeFileName(project.name).toLowerCase() !== stem.toLowerCase()) project.name = stem.trim() || project.name;
        this.files.set(project.id, path);
        projects.push({ ...project, modified: statSync(path).mtimeMs });
      } catch {
        // A file that cannot be read stays where it is; the other projects still open.
      }
    }
    return projects.sort((a, b) => b.modified - a.modified);
  }

  /** Reads a project; when the file is damaged its last good version takes its place. */
  private readOrRestore(path: string): Project {
    try {
      return this.read(path);
    } catch (error) {
      if (error instanceof ProjectError && error.problem === 'damaged') {
        const id = [...this.known()].find(([, known]) => known === path)?.[0];
        if (id && existsSync(this.backup(id))) {
          const project = this.read(this.backup(id));
          copyFileSync(path, `${path}.broken`);
          copyFileSync(this.backup(id), path);
          return project;
        }
      }
      throw error;
    }
  }

  /** Where each backed-up project was saved, so that a damaged file can be matched with its backup. */
  private known(): Map<string, string> {
    const known = new Map<string, string>();
    if (!existsSync(this.backups)) return known;
    for (const file of readdirSync(this.backups)) {
      const id = file.split('.')[0]!;
      try {
        known.set(id, this.path(this.read(join(this.backups, file)).name));
      } catch {
        // A damaged backup cannot help.
      }
    }
    return known;
  }

  private locate(id: string): string {
    if (!this.files.has(id)) this.list();
    const path = this.files.get(id);
    if (!path) throw new ProjectError('missing');
    return path;
  }

  open(id: string): ProjectResult {
    return attempt(() => {
      const path = this.locate(id);
      const name = this.list().find((project) => project.id === id)?.name;
      const project = this.readOrRestore(path);
      return { ...project, id, name: name ?? project.name };
    });
  }

  private freeName(name: string, ownPath?: string): string {
    return uniqueName(name, (candidate) => {
      const path = this.path(candidate);
      return path.toLowerCase() !== ownPath?.toLowerCase() && existsSync(path);
    });
  }

  create(project: Project): ProjectResult {
    return attempt(() => {
      mkdirSync(this.folder, { recursive: true });
      const created = { ...project, id: randomUUID(), name: this.freeName(project.name) };
      const path = this.path(created.name);
      writeFileSafely(path, JSON.stringify(created));
      this.files.set(created.id, path);
      return created;
    });
  }

  /** Saves a project. When its name changed, the file is renamed too. */
  save(project: Project): SavedState {
    const path = this.locate(project.id);
    const name = this.freeName(project.name, path);
    const target = this.path(name);
    mkdirSync(this.backups, { recursive: true });
    if (existsSync(path)) {
      try {
        this.read(path);
        copyFileSync(path, this.backup(project.id));
      } catch {
        // Only a good version may replace the backup.
      }
    }
    writeFileSafely(path, JSON.stringify({ ...project, name }));
    if (target !== path) {
      renameSync(path, target);
      this.files.set(project.id, target);
    }
    return { name, modified: statSync(target).mtimeMs };
  }

  rename(id: string, name: string): SavedState {
    const path = this.locate(id);
    return this.save({ ...this.readOrRestore(path), id, name });
  }

  duplicate(id: string): ProjectResult {
    return attempt(() => {
      const result = this.open(id);
      if (!result.ok) throw new ProjectError(result.problem);
      const copy = this.create(result.project);
      if (!copy.ok) throw new ProjectError(copy.problem);
      return copy.project;
    });
  }

  async remove(id: string): Promise<void> {
    await this.moveToTrash(this.locate(id));
    this.files.delete(id);
    rmSync(this.backup(id), { force: true });
  }

  /** Copies a project file from anywhere into the projects folder. */
  importFile(path: string): ProjectResult {
    return attempt(() => {
      const created = this.create(this.read(path));
      if (!created.ok) throw new ProjectError(created.problem);
      return created.project;
    });
  }

  exportFile(id: string, target: string): void {
    copyFileSync(this.locate(id), target);
  }
}

function attempt(run: () => Project): ProjectResult {
  try {
    return { ok: true, project: run() };
  } catch (error) {
    return { ok: false, problem: error instanceof ProjectError ? error.problem : 'disk' };
  }
}
