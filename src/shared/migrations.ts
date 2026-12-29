import { PARTS, pinDef } from '@parts/registry';
import { PROJECT_VERSION, projectSchema, type Project } from './project-schema';

/** `missing`: no such project. `disk`: the file could not be read or written. */
export type ProjectProblem = 'damaged' | 'newer' | 'missing' | 'disk';
export class ProjectError extends Error {
  constructor(readonly problem: ProjectProblem) {
    super(problem);
  }
}

/** `MIGRATIONS[n]` turns a file of version n into version n + 1. */
const MIGRATIONS: Record<number, (file: Record<string, unknown>) => Record<string, unknown>> = {};

/** Reads the text of a project file. Everything in it is checked because files are shared between people. */
export function parseProject(text: string): Project {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    throw new ProjectError('damaged');
  }
  if (typeof file !== 'object' || file === null || Array.isArray(file)) throw new ProjectError('damaged');
  let data = file as Record<string, unknown>;
  if (typeof data['version'] !== 'number') throw new ProjectError('damaged');
  if (data['version'] > PROJECT_VERSION) throw new ProjectError('newer');
  while (data['version'] !== PROJECT_VERSION) {
    const migrate = MIGRATIONS[data['version'] as number];
    if (!migrate) throw new ProjectError('damaged');
    data = migrate(data);
  }
  const result = projectSchema.safeParse(data);
  if (!result.success) throw new ProjectError('damaged');
  const project = result.data;

  const types = new Map(project.parts.map((part) => [part.id, part.type]));
  if (types.size !== project.parts.length) throw new ProjectError('damaged');
  if (project.parts.some((part) => !PARTS.has(part.type))) throw new ProjectError('damaged');
  const endExists = (end: { part: string; pin: string }) => {
    const type = types.get(end.part);
    return type !== undefined && pinDef(type, end.pin) !== undefined;
  };
  // A wire without both ends would only confuse, so it is dropped.
  project.wires = project.wires.filter((wire) => endExists(wire.from) && endExists(wire.to));
  return project;
}
