import { create } from 'zustand';
import i18next from 'i18next';
import { newProject } from '@shared/circuit/new-project';
import type { ProjectAnswer } from '@shared/ipc-types';
import type { ProjectProblem } from '@shared/migrations';
import type { Circuit, Project } from '@shared/project-schema';
import { useNav, type Section } from './nav';
import { showMessage } from './message';
import { useSettings } from './settings';

const UNDO_STEPS = 100;
const SAVE_DELAY = 500;

export type SaveState = 'saved' | 'saving' | 'failed';

interface ProjectState {
  project: Project | null;
  saveState: SaveState;
  past: Circuit[];
  future: Circuit[];
  /** Changes the circuit as one step that can be undone. */
  changeCircuit: (circuit: Circuit) => void;
  undo: () => void;
  redo: () => void;
  /** Setting of a sensor for the simulation. It is saved, but it is not a step to undo. */
  setProp: (part: string, id: string, value: number) => void;
  /** Changes everything else; blocks have their own undo. */
  patch: (patch: Partial<Pick<Project, 'name' | 'blocks' | 'lastSection' | 'task'>>) => void;
}

let timer: ReturnType<typeof setTimeout> | undefined;
let writing: Promise<void> = Promise.resolve();
let unsaved = false;

function scheduleSave() {
  unsaved = true;
  useProject.setState({ saveState: 'saving' });
  clearTimeout(timer);
  timer = setTimeout(() => void saveNow(), SAVE_DELAY);
}

/** Writes pending changes. Saves run one after the other. */
export function saveNow(): Promise<void> {
  clearTimeout(timer);
  writing = writing.then(async () => {
    const { project } = useProject.getState();
    if (!unsaved || !project) return;
    unsaved = false;
    try {
      const saved = await window.api.projects.save(JSON.stringify(project));
      const now = useProject.getState().project;
      if (now?.id === project.id && now.name === project.name && saved.name !== project.name) {
        useProject.setState({ project: { ...now, name: saved.name } });
      }
      if (!unsaved) useProject.setState({ saveState: 'saved' });
    } catch {
      unsaved = true;
      useProject.setState({ saveState: 'failed' });
      // The disk may be full only for a moment, so it is tried again.
      timer = setTimeout(() => void saveNow(), 5000);
    }
  });
  return writing;
}

const circuitOf = ({ parts, wires }: Project): Circuit => ({ parts, wires });

export const useProject = create<ProjectState>((set, get) => ({
  project: null,
  saveState: 'saved',
  past: [],
  future: [],
  changeCircuit: ({ parts, wires }) => {
    const { project, past } = get();
    if (!project || (project.parts === parts && project.wires === wires)) return;
    set({
      project: { ...project, parts, wires },
      past: [...past.slice(1 - UNDO_STEPS), circuitOf(project)],
      future: [],
    });
    scheduleSave();
  },
  undo: () => {
    const { project, past, future } = get();
    const before = past.at(-1);
    if (!project || !before) return;
    set({ project: { ...project, ...before }, past: past.slice(0, -1), future: [circuitOf(project), ...future] });
    scheduleSave();
  },
  redo: () => {
    const { project, past, future } = get();
    const [after, ...rest] = future;
    if (!project || !after) return;
    set({ project: { ...project, ...after }, past: [...past, circuitOf(project)], future: rest });
    scheduleSave();
  },
  setProp: (id, key, value) => {
    const { project } = get();
    if (!project) return;
    const parts = project.parts.map((part) =>
      part.id === id ? { ...part, props: { ...part.props, [key]: value } } : part,
    );
    set({ project: { ...project, parts } });
    scheduleSave();
  },
  patch: (patch) => {
    const { project } = get();
    if (!project) return;
    set({ project: { ...project, ...patch } });
    scheduleSave();
  },
}));

const PROBLEM_KEYS: Record<ProjectProblem, string> = {
  damaged: 'project.problem.damaged',
  newer: 'project.problem.newer',
  missing: 'project.problem.missing',
  disk: 'project.problem.disk',
};
export const showProblem = (problem: ProjectProblem) => showMessage(i18next.t(PROBLEM_KEYS[problem]));

/** Shows a project that has just been read. */
function show(result: ProjectAnswer, section?: Section): boolean {
  if (!result.ok) {
    showProblem(result.problem);
    return false;
  }
  unsaved = false;
  const project = JSON.parse(result.project) as Project;
  useProject.setState({ project, past: [], future: [], saveState: 'saved' });
  useNav.getState().openSection(section ?? project.lastSection);
  return true;
}

export async function openProject(id: string): Promise<boolean> {
  await saveNow();
  return show(await window.api.projects.open(id));
}

export async function startProject(change: Partial<Project> = {}): Promise<boolean> {
  await saveNow();
  const project = {
    ...newProject(i18next.t('project.defaultName', { number: 1 }), useSettings.getState().settings.board),
    ...change,
  };
  return show(await window.api.projects.create(JSON.stringify(project)));
}

/** Goes on in a copy with another name; the project itself stays as it was saved. Returns the name of the copy. */
export async function copyProject(name: string): Promise<string | null> {
  await saveNow();
  const { project } = useProject.getState();
  if (!project) return null;
  const copied = show(
    await window.api.projects.create(JSON.stringify({ ...project, name })),
    useNav.getState().section,
  );
  return copied ? useProject.getState().project!.name : null;
}

export async function openProjectFile(): Promise<void> {
  await saveNow();
  const result = await window.api.projects.openFile();
  if (result) show(result);
}

export function switchSection(section: Section): void {
  useNav.getState().openSection(section);
  if (useProject.getState().project?.lastSection !== section) useProject.getState().patch({ lastSection: section });
}

export async function goHome(): Promise<void> {
  await saveNow();
  useNav.getState().go('home');
}
