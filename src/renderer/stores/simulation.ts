import { create } from 'zustand';
import i18n from 'i18next';
import type { LiveState } from '@parts/art-types';
import type { GeneratedCode } from '@blocks/generator/program';
import { codeOf } from '@blocks/workspace';
import { boardOf } from '@shared/circuit/board';
import type { CompileProblem, CompileResult } from '@shared/compile-types';
import type { Project } from '@shared/project-schema';
import { watchList } from '@simulation/prepare';
import type { Frame, FromWorker, ToWorker } from '@simulation/protocol';
import { blockOfError } from '../code/code-problems';
import { playSounds, silence } from '../simulation/sound';
import { clearGraph, graphs, numberOf } from './graph';
import { showMessage } from './message';
import { useProject } from './project';
import { lastLines } from './serial-text';
import { useSettings } from './settings';
import { probesOf, putVoltmeterAway, useVoltmeter } from './voltmeter';

const SERIAL_EVERY = 100;

interface SimulationState {
  /** `preparing`: the program is being compiled. */
  state: 'preparing' | 'ready' | 'running';
  states: ReadonlyMap<string, LiveState>;
  block: string | null;
  /** Block with a mistake. */
  wrong: string | null;
  variables: Frame['variables'];
  serial: string;
  baudRate: number;
  serialOpen: boolean;
  /** Something was written while the panel was closed. */
  serialNew: boolean;
  slow: boolean;
  behind: boolean;
  /** The program stands still, or runs a single block. */
  paused: boolean;
  /** The block has not finished yet. */
  waiting: boolean;
  /** Variables that the last block changed. */
  changed: ReadonlySet<string>;
  shorted: boolean;
  problem: CompileProblem | null;
}

const NOTHING: ReadonlyMap<string, LiveState> = new Map();
const NONE: ReadonlySet<string> = new Set();
const stopped = {
  states: NOTHING,
  block: null,
  variables: [],
  behind: false,
  paused: false,
  waiting: false,
  changed: NONE,
};

export const useSimulation = create<SimulationState>(() => ({
  state: 'preparing',
  ...stopped,
  wrong: null,
  serial: '',
  baudRate: 0,
  serialOpen: false,
  serialNew: false,
  slow: false,
  shorted: false,
  problem: null,
}));

type FrameListener = (time: number, states: ReadonlyMap<string, LiveState>) => void;
const frameListeners = new Set<FrameListener>();
/** For watchers that need every picture; the store only changes when something looks different. */
export const onFrame = (listener: FrameListener): void => void frameListeners.add(listener);

let worker: Worker | null = null;
let prepared: { project: Project; code: GeneratedCode; result: Promise<CompileResult> } | null = null;
let decoder = new TextDecoder();
let waiting = '';
let serialAt = 0;
/** Starts and leavings are counted, so an answer that comes too late is ignored. */
let visit = 0;

const tell = (message: ToWorker) => worker?.postMessage(message);

/** Compiles the program as soon as the section opens, so it can start without waiting. */
export function prepareSimulation(): void {
  const project = useProject.getState().project!;
  const now = ++visit;
  const code = codeOf(project);
  useSimulation.setState({ state: 'ready', ...stopped, wrong: null, serial: '', serialNew: false, shorted: false });
  // An unfinished program is not compiled; "Start" shows what is missing.
  if (firstUnfinished(code)) {
    prepared = null;
    return;
  }
  useSimulation.setState({ state: 'preparing' });
  prepared = { project, code, result: window.api.tools.compile(code.text, 'simulation', boardOf(project)!.type) };
  void prepared.result.then(() => {
    if (visit === now && useSimulation.getState().state === 'preparing') useSimulation.setState({ state: 'ready' });
  });
}

export const firstUnfinished = (code: GeneratedCode) =>
  code.problems.find(({ kind }) => kind !== 'pinConflict' && kind !== 'pinComputed')?.block;

export async function startSimulation(): Promise<void> {
  if (!prepared) {
    const wrong = firstUnfinished(codeOf(useProject.getState().project!));
    if (wrong) {
      useSimulation.setState({ wrong });
      showMessage(i18n.t('code.unfinished'));
      return;
    }
    prepareSimulation();
    if (!prepared) return;
  }
  const now = visit;
  const { code } = prepared;
  const result = await prepared.result;
  if (visit !== now) return;
  if (!result.ok && result.problem === 'cancelled') {
    // An upload took the place of the preparation.
    prepared = null;
    return startSimulation();
  }
  if (!result.ok) {
    const mistake = blockOfError(result, code.lines);
    if (mistake) {
      useSimulation.setState({ wrong: mistake.block });
      showMessage(i18n.t('code.codeProblem', { message: mistake.message }));
    } else useSimulation.setState({ problem: result });
    // The next try compiles again.
    prepared = null;
    return;
  }
  worker ??= createWorker();
  decoder = new TextDecoder();
  waiting = '';
  clearGraph('simulation');
  const { parts, wires } = useProject.getState().project!;
  useSimulation.setState({ state: 'running', ...stopped, wrong: null, serial: '', serialNew: false, shorted: false });
  tell({
    type: 'start',
    hex: result.hex,
    circuit: { parts, wires },
    slow: useSimulation.getState().slow,
    probes: probesOf(useVoltmeter.getState()),
    ...watchList(code, result.debug ?? { lines: [], waits: [], symbols: [] }),
  });
}

export function stopSimulation(): void {
  tell({ type: 'stop' });
  silence();
  useSimulation.setState({ state: 'ready', ...stopped, shorted: false });
}

/** Leaves the section. The next visit starts with the changed project. */
export function closeSimulation(): void {
  visit++;
  worker?.terminate();
  worker = null;
  prepared = null;
  putVoltmeterAway();
  silence();
  void window.api.tools.cancel();
  useSimulation.setState({ state: 'preparing', ...stopped, wrong: null, problem: null, shorted: false });
}

export function setSlow(slow: boolean): void {
  useSimulation.setState({ slow });
  tell({ type: 'slow', slow });
}
export function pauseSimulation(): void {
  useSimulation.setState({ paused: true });
  silence();
  tell({ type: 'pause' });
}
/** Runs one block of the paused program. */
export function nextBlock(): void {
  useSimulation.setState({ changed: NONE });
  tell({ type: 'step' });
}
export function resumeSimulation(): void {
  useSimulation.setState({ paused: false, waiting: false, changed: NONE });
  tell({ type: 'resume' });
}
export function setControl(part: string, id: string, value: number): void {
  tell({ type: 'control', part, id, value });
}
/** Sends letters from the phone to a part, exactly as they are. */
export function sendMessage(part: string, text: string): void {
  tell({ type: 'message', part, bytes: new TextEncoder().encode(text) });
}
export function sendSerial(text: string): void {
  tell({ type: 'serial', bytes: new TextEncoder().encode(`${text}\n`) });
}
export function openSerial(serialOpen: boolean): void {
  useSimulation.setState({ serialOpen, serialNew: false });
}
export const clearSerial = () => useSimulation.setState({ serial: '' });

useVoltmeter.subscribe((state, before) => {
  const [now, old] = [probesOf(state), probesOf(before)];
  if (JSON.stringify(now) === JSON.stringify(old)) return;
  // The old number belongs to another place.
  if (state.volts !== undefined) useVoltmeter.setState({ volts: undefined });
  tell({ type: 'probes', probes: now });
});

function createWorker(): Worker {
  const created = new Worker(new URL('../../simulation/worker.ts', import.meta.url), { type: 'module' });
  created.addEventListener('message', ({ data }: MessageEvent<FromWorker>) => {
    if (useSimulation.getState().state !== 'running') return;
    if (data.type === 'frame') showFrame(data);
    else if (data.type === 'short') {
      silence();
      useSimulation.setState({ state: 'ready', shorted: true, block: null });
    } else {
      stopSimulation();
      useSimulation.setState({ problem: { ok: false, problem: 'failed', errors: [], detail: data.message } });
    }
  });
  created.addEventListener('error', (event) => {
    stopSimulation();
    worker = null;
    useSimulation.setState({ problem: { ok: false, problem: 'failed', errors: [], detail: event.message } });
  });
  return created;
}

const same = (a: LiveState | undefined, b: LiveState) =>
  a !== undefined &&
  Object.keys(b).length === Object.keys(a).length &&
  Object.entries(b).every(
    ([key, value]) => Object.is(a[key], value) || JSON.stringify(a[key]) === JSON.stringify(value),
  );

const changedNames = (before: Frame['variables'], now: Frame['variables']): ReadonlySet<string> =>
  new Set(now.filter((item, index) => before[index] && item.value !== before[index].value).map(({ name }) => name));

function showFrame({ time, parts, block, variables, serial, baudRate, behind, volts, waiting: busy }: Frame): void {
  if (volts !== undefined) useVoltmeter.setState({ volts });
  const before = useSimulation.getState();
  // A part that has not changed keeps its old state object, so it is not drawn again.
  let changed = before.states.size !== Object.keys(parts).length;
  const states = new Map<string, LiveState>();
  for (const [id, state] of Object.entries(parts)) {
    const old = before.states.get(id);
    const keep = same(old, state);
    states.set(id, keep ? old! : state);
    changed ||= !keep;
  }
  const sameVariables =
    variables.length === before.variables.length &&
    variables.every((item, index) => item.value === before.variables[index]!.value);
  useSimulation.setState({
    ...(changed ? { states } : {}),
    ...(sameVariables ? {} : { variables, changed: before.paused ? changedNames(before.variables, variables) : NONE }),
    ...(busy === before.waiting ? {} : { waiting: busy }),
    ...(block === before.block ? {} : { block }),
    ...(behind === before.behind ? {} : { behind }),
    ...(baudRate === before.baudRate ? {} : { baudRate }),
  });
  for (const listener of frameListeners) listener(time, states);
  playSounds(states, useSettings.getState().settings.sound && !before.paused);
  const text = serial.length > 0 ? decoder.decode(serial, { stream: true }) : '';
  waiting += text;
  graphs.simulation.write(text, time);
  for (const { name, value } of variables) {
    const amount = numberOf(value);
    if (amount !== null) graphs.simulation.add(`$${name}`, amount, time);
  }
  if (waiting && performance.now() - serialAt > SERIAL_EVERY) {
    serialAt = performance.now();
    useSimulation.setState({
      serial: lastLines(before.serial + waiting.replaceAll('\r', '')),
      ...(before.serialOpen ? {} : { serialNew: true }),
    });
    waiting = '';
  }
}
