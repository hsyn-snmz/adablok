import i18next from 'i18next';
import { create } from 'zustand';
import type { LiveState } from '@parts/art-types';
import { partDef, propsOf } from '@parts/registry';
import { circuitReady, currentStep, situationOf, stepsDone, TASK_DEFS, taskOf, type TaskId } from '@shared/tasks';
import type { Place, Watcher } from '@shared/tasks/types';
import { useCircuitUi } from './circuit';
import { useCode } from './code';
import { useNav } from './nav';
import { openProject, startProject, switchSection, useProject } from './project';
import { useSettings } from './settings';
import { onFrame, useSimulation } from './simulation';

const DELAY = 250;

interface TaskState {
  /** Task of the open project; null when it has none or the user closed it. */
  task: TaskId | null;
  done: boolean[];
  step: number;
  finished: boolean;
  /** The words of the hint are open. */
  hint: boolean;
  /** What the hint points at, as a CSS selector. */
  ring: string | null;
}
const NONE: TaskState = { task: null, done: [], step: 0, finished: false, hint: false, ring: null };
export const useTask = create<TaskState>(() => NONE);

export function useTaskProgress() {
  const progress = useSettings((state) => state.settings.tasks);
  const isDone = (id: TaskId) => progress[id]?.done === true;
  /** Steps were made, but the task is not finished. */
  const isStarted = (id: TaskId) => !isDone(id) && (progress[id]?.step ?? 0) > 0;
  const next = TASK_DEFS.find((task) => !isDone(task.id)) ?? TASK_DEFS[0];
  return { isDone, isStarted, next, doneCount: TASK_DEFS.filter((task) => isDone(task.id)).length };
}

function saveProgress(id: TaskId, step: number, done: boolean): void {
  const { settings, update } = useSettings.getState();
  const before = settings.tasks[id];
  // A finished task stays finished when it is done once more.
  const next = { step, done: done || before?.done === true };
  if (before?.step === next.step && before.done === next.done) return;
  void update({ tasks: { ...settings.tasks, [id]: next } });
}

/** Opens the unfinished project of a task, or a new one. */
export async function startTask(id: TaskId): Promise<void> {
  const started = useSettings.getState().settings.tasks[id];
  if (started && !started.done) {
    const projects = await window.api.projects.list().catch(() => []);
    const mine = projects.filter((project) => project.task === id).sort((a, b) => b.modified - a.modified)[0];
    if (mine && (await openProject(mine.id))) return look();
  }
  await startProject({ name: i18next.t(`tasks.items.${id}.name`), task: id });
}

/** Hides the strip. The project keeps its task, so it can be continued from the page with the tasks. */
export const closeTask = (): void => useTask.setState(NONE);

/** Compares the open project with the steps. */
function look(): void {
  const { project } = useProject.getState();
  const task = taskOf(project?.task);
  if (!project || !task) return useTask.setState(NONE);
  const done = stepsDone(task, situationOf(project));
  const step = currentStep(done);
  const before = useTask.getState();
  const moved = before.task !== task.id || before.step !== step;
  useTask.setState({ task: task.id, done, step, finished: false, ...(moved ? { hint: false, ring: null } : {}) });
  saveProgress(task.id, step, false);
}

function finish(id: TaskId): void {
  const { steps } = taskOf(id)!;
  useTask.setState({ done: steps.map(() => true), step: steps.length, finished: true, hint: false, ring: null });
  saveProgress(id, steps.length, true);
  // From now on it is a normal project, so changes do not take anything back.
  useProject.getState().patch({ task: undefined });
}

export function watchTask(): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  useProject.subscribe(({ project }, { project: before }) => {
    if (project?.id !== before?.id) {
      clearTimeout(timer);
      look();
    } else if (
      project?.parts !== before?.parts ||
      project?.wires !== before?.wires ||
      project?.blocks !== before?.blocks
    ) {
      clearTimeout(timer);
      if (useTask.getState().task && !useTask.getState().finished)
        timer = setTimeout(() => {
          if (useTask.getState().task && !useTask.getState().finished) look();
        }, DELAY);
    }
  });

  // A new run gets a new watcher.
  let watcher: Watcher | null = null;
  useSimulation.subscribe(({ state }, { state: before }) => {
    if (state === before) return;
    watcher = null;
    const { task: id, finished } = useTask.getState();
    const project = useProject.getState().project;
    const task = taskOf(id ?? undefined);
    if (state !== 'running' || !task || finished || !project) return;
    const situation = situationOf(project);
    const last = task.steps.at(-1)!;
    if (last.kind === 'result' && circuitReady(task, stepsDone(task, situation))) watcher = last.watch(situation);
  });
  onFrame((time: number, states: ReadonlyMap<string, LiveState>) => {
    const { task, finished } = useTask.getState();
    if (!watcher || !task || finished) return;
    const setting = (id: string, name: string) => {
      const part = useProject.getState().project?.parts.find((item) => item.id === id);
      return part ? Number(propsOf(part)[name]) : NaN;
    };
    if (watcher({ time, state: (id) => states.get(id) ?? {}, setting })) finish(task);
  });
}

/** Leads to the place of a hint without doing the step. */
export function showPlace(place: Place): void {
  // The words would cover what they talk about.
  useTask.setState({ hint: false });
  const project = useProject.getState().project!;
  const ring = (selector: string) => useTask.setState({ ring: selector });
  if ('parts' in place) {
    const have = new Map<string, number>();
    for (const { type } of project.parts) have.set(type, (have.get(type) ?? 0) + 1);
    const missing = place.parts.find((type) => {
      const left = have.get(type) ?? 0;
      have.set(type, left - 1);
      return left <= 0;
    });
    switchSection('circuit');
    if (!missing) return pointAt(place.parts);
    const { group } = partDef(missing);
    if (group !== 'board') useCircuitUi.setState({ partGroup: group, partsOpen: true });
    ring(`[data-part-type="${missing}"]`);
  } else if ('wires' in place) {
    switchSection('circuit');
    pointAt(place.wires);
  } else if ('group' in place) {
    switchSection('code');
    useCode.setState({ group: place.group });
    ring(`[data-group="${place.group}"]`);
  } else {
    const running = useNav.getState().section === 'simulation' && useSimulation.getState().state === 'running';
    switchSection('simulation');
    ring(running && 'control' in place ? `[data-control="${place.control}"]` : '.simulation-buttons .start');
  }
}

function pointAt(types: string[]): void {
  const parts = useProject.getState().project!.parts;
  useCircuitUi.getState().point(parts.filter((part) => types.includes(part.type)).map((part) => part.id));
}
