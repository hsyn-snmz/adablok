import type { LiveState } from '@parts/art-types';
import type { Circuit, WireEnd } from '@shared/project-schema';
import type { WatchedVariable } from './variables';

export interface SimulationStart {
  hex: string;
  circuit: Circuit;
  /** Start address of each block; the number is its place in `blocks`, counted from 1. */
  marks: [address: number, block: number][];
  blocks: string[];
  /** Numbers of the loops with nothing inside. */
  idle: number[];
  waits: number[];
  variables: WatchedVariable[];
  slow: boolean;
  probes: Probes;
}
/** Where the red and the black end of the voltmeter are; null while it is put away or an end is nowhere. */
export type Probes = [red: WireEnd, black: WireEnd] | null;

export type ToWorker =
  | ({ type: 'start' } & SimulationStart)
  | { type: 'stop' }
  | { type: 'slow'; slow: boolean }
  | { type: 'pause' }
  /** Runs one block, without waiting for a `delay`. */
  | { type: 'step' }
  | { type: 'resume' }
  | { type: 'control'; part: string; id: string; value: number }
  /** Something a part gets without a wire. */
  | { type: 'message'; part: string; bytes: Uint8Array }
  | { type: 'probes'; probes: Probes }
  | { type: 'serial'; bytes: Uint8Array };

export interface Frame {
  type: 'frame';
  /** Simulated milliseconds since the start. */
  time: number;
  parts: Record<string, LiveState>;
  block: string | null;
  /** The block has not finished: it waits for time or for something to happen. */
  waiting: boolean;
  variables: { name: string; value: string }[];
  /** Reading of the voltmeter: null when its ends are not joined. Missing when there is nothing new. */
  volts?: number | null;
  /** New bytes from the program. */
  serial: Uint8Array;
  baudRate: number;
  /** The computer cannot keep up with the speed of a real board. */
  behind: boolean;
}
export type FromWorker = Frame | { type: 'short' } | { type: 'failed'; message: string };
