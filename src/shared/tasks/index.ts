import type { Project } from '../project-schema';
import { barrier } from './items/barrier';
import { blink } from './items/blink';
import { brightness } from './items/brightness';
import { button } from './items/button';
import { colors } from './items/colors';
import { led } from './items/led';
import { melody } from './items/melody';
import { night } from './items/night';
import { percent } from './items/percent';
import { thermometer } from './items/thermometer';
import { traffic } from './items/traffic';
import { TaskProgram } from './program';
import type { Situation, TaskDef } from './types';
import { Wiring } from './wiring';

/** The tasks in their fixed order. */
export const TASK_DEFS = [
  led,
  blink,
  traffic,
  button,
  melody,
  brightness,
  night,
  colors,
  barrier,
  thermometer,
  percent,
] as const satisfies readonly TaskDef[];

export const situationOf = ({ parts, wires, blocks }: Pick<Project, 'parts' | 'wires' | 'blocks'>): Situation => ({
  wiring: new Wiring({ parts, wires }),
  program: new TaskProgram(blocks),
});

/** Steps that are right at this moment. The result counts when the simulation has shown it. */
export const stepsDone = (task: TaskDef, situation: Situation): boolean[] =>
  task.steps.map((step) => step.kind !== 'result' && step.done(situation));

/** The step to work on: the first one that is not right. */
export const currentStep = (done: boolean[]): number => {
  const first = done.indexOf(false);
  return first < 0 ? done.length - 1 : first;
};

/** The simulation only decides about a task when its circuit is right, whatever the program looks like. */
export const circuitReady = (task: TaskDef, done: boolean[]): boolean =>
  task.steps.every((step, index) => step.kind !== 'circuit' || done[index]);
export type TaskId = (typeof TASK_DEFS)[number]['id'];
export const taskOf = (id: string | undefined): (TaskDef & { id: TaskId }) | undefined =>
  TASK_DEFS.find((task) => task.id === id);
