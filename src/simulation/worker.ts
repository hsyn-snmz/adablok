import { boardOf } from '@shared/circuit/board';
import { CLOCK, Engine } from './engine';
import { Pacer } from './pacing';
import type { FromWorker, Probes, SimulationStart, ToWorker } from './protocol';
import { readVariable } from './variables';

const FRAME = 1000 / 60;
/** The numbers of the voltmeter change slowly enough to read them. */
const READING = 250;
/** How long a block stays in view while the program runs slowly. */
const BLOCK_TIME = 420;
/** A single block may keep the computer busy this long before messages get their turn. */
const STEP_WORK = 12;
/** After this time the user is told that a block waits. */
const PATIENCE = 250;

let engine: Engine | null = null;
let setup: SimulationStart | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let pacer = new Pacer();
let lastFrame = 0;
let waitUntil = 0;
let readAt = 0;
let probing = false;
let mode: 'run' | 'paused' | 'step' = 'run';
let stepSince = 0;

const send = (message: FromWorker) => postMessage(message);

function start(message: SimulationStart): void {
  stop();
  setup = message;
  engine = new Engine(message.circuit, message);
  engine.stepping = message.slow;
  setProbes(message.probes);
  pacer = new Pacer();
  waitUntil = 0;
  mode = 'run';
  loop();
}

function setProbes(probes: Probes): void {
  probing = probes !== null;
  readAt = 0;
  engine?.setProbes(probes);
}

function stop(): void {
  clearTimeout(timer);
  engine = null;
}

/** Stops right before the next block, or in the middle of one that waits. */
function pause(running: Engine): void {
  mode = 'paused';
  running.stepping = true;
  if (!running.stopped && !running.waiting) running.run(CLOCK / 50);
  running.glance();
}

/** Goes on with a single block as fast as the computer can. */
function finishBlock(running: Engine): void {
  const start = performance.now();
  while (performance.now() - start < STEP_WORK && !running.shorted) {
    if (!running.run(CLOCK / 1000)) continue;
    mode = 'paused';
    running.glance();
    return;
  }
}

function loop(): void {
  if (!engine) return;
  const now = performance.now();
  if (mode === 'step') finishBlock(engine);
  else if (mode === 'run' && now >= waitUntil) {
    if (waitUntil > 0) pacer.restart();
    waitUntil = 0;
    pacer.tick((cycles) => {
      if (!engine!.run(cycles)) return !engine!.shorted;
      engine!.glance();
      waitUntil = performance.now() + BLOCK_TIME;
      return false;
    });
  }
  if (now - lastFrame >= FRAME - 2 || engine.shorted) {
    lastFrame = now;
    sendFrame(engine, setup!);
  }
  if (engine.shorted) {
    send({ type: 'short' });
    return stop();
  }
  timer = setTimeout(loop, 2);
}

function sendFrame(running: Engine, { circuit, blocks, variables }: SimulationStart): void {
  const parts = running.states();
  const board = boardOf(circuit);
  if (board) parts[board.id] = running.boardState();
  const reading = probing && lastFrame - readAt >= READING;
  if (reading) readAt = lastFrame;
  send({
    type: 'frame',
    time: (running.cpu.cycles / CLOCK) * 1000,
    parts,
    block: blocks[running.block - 1] ?? null,
    waiting: mode === 'step' ? performance.now() - stepSince > PATIENCE : mode === 'paused' && !running.stopped,
    variables: variables.flatMap((variable) => {
      const value = readVariable(running.memory, variable);
      return value === null ? [] : [{ name: variable.name, value }];
    }),
    ...(reading ? { volts: running.readProbes() } : {}),
    serial: running.takeSerial(),
    baudRate: running.baudRate,
    behind: pacer.isSlow,
  });
}

addEventListener('message', ({ data }: MessageEvent<ToWorker>) => {
  try {
    if (data.type === 'start') start(data);
    else if (data.type === 'stop') stop();
    else if (data.type === 'control') engine?.setControl(data.part, data.id, data.value);
    else if (data.type === 'message') engine?.sendMessage(data.part, data.bytes);
    else if (data.type === 'probes') setProbes(data.probes);
    else if (data.type === 'serial') engine?.sendSerial(data.bytes);
    else if (!engine) return;
    else if (data.type === 'pause') {
      if (mode === 'run') pause(engine);
    } else if (data.type === 'step') {
      if (mode !== 'paused') return;
      mode = 'step';
      stepSince = performance.now();
    } else if (data.type === 'resume') {
      if (mode === 'run') return;
      mode = 'run';
      engine.stepping = setup!.slow;
      waitUntil = 0;
      pacer.restart();
    } else {
      setup!.slow = data.slow;
      if (mode !== 'run') return;
      engine.stepping = data.slow;
      waitUntil = 0;
    }
  } catch (error) {
    stop();
    send({ type: 'failed', message: String(error) });
  }
});
