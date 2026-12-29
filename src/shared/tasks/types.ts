import type { LiveState } from '@parts/art-types';
import type { GroupId } from '@blocks/types';
import type { TaskProgram } from './program';
import type { Wiring } from './wiring';

export interface Situation {
  wiring: Wiring;
  program: TaskProgram;
}

/** One look at the running simulation. */
export interface Moment {
  /** Simulated milliseconds since the start. */
  time: number;
  state(part: string): LiveState;
  /** Position of a slider, for example the distance in front of a sensor. */
  setting(part: string, id: string): number;
}
/** Looks at every moment of a run and says when the result has been seen. */
export type Watcher = (moment: Moment) => boolean;

/** Where a hint points. Several parts: the first one that is still missing. */
export type Place =
  { parts: string[] } | { wires: string[] } | { group: GroupId } | { control: string } | { start: true };

export type StepDef =
  /** Has to be right in the circuit. */
  | { kind: 'circuit'; show: Place; done: (situation: Situation) => boolean }
  /** A usual way to write it. Another program is fine too when the simulation shows the wanted result. */
  | { kind: 'blocks'; show: Place; done: (situation: Situation) => boolean }
  | { kind: 'result'; show: Place; watch: (situation: Situation) => Watcher };

/** The texts are under `tasks.items.<id>`: `steps.<number>.do`, `steps.<number>.hint` and `try`. */
export interface TaskDef {
  id: string;
  steps: StepDef[];
}
