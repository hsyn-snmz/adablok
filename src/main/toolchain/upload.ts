import { existsSync } from 'node:fs';
import type { ChipName } from '@parts/types';
import type { UploadProblem } from '@shared/board-types';
import type { Tool } from './paths';
import { runProgram } from './process';

const TIME_LIMIT = 60_000;
/** How the program that waits in the chip wants to be spoken to. */
const WAYS: Record<ChipName, string> = { atmega328p: 'arduino', atmega2560: 'wiring' };
/** Speed of the Uno, the Mega and of newer Nanos, and the one of older Nanos. */
export const SPEEDS = [115200, 57600] as const;
export type Speed = (typeof SPEEDS)[number];
/** Both bars, writing and reading back, have 50 signs. */
const SIGNS = 100;

/** Counts the signs of the progress bars while the text comes in. */
export function progressReader(onPart: (part: number) => void): (text: string) => void {
  let all = '';
  return (text) => {
    all += text;
    const signs = [...all.matchAll(/^(?:Writing|Reading) \| (#*)/gm)].reduce((sum, [, bar]) => sum + bar!.length, 0);
    onPart(Math.min(1, signs / SIGNS));
  };
}

/** Texts of Windows inside the output are in the language of the computer, so only those of the tool are read. */
export function problemOf(output: string, plugged: boolean): UploadProblem['problem'] {
  // "unable to open port" also follows when the port is fine and nothing answers.
  if (output.includes('cannot open port')) return plugged ? 'busy' : 'gone';
  const started = /^Writing \|/m.test(output);
  if (!started && plugged && /not in sync|out of sync|not responding|signature|timeout/i.test(output)) return 'silent';
  return 'interrupted';
}

interface WriteJob {
  port: string;
  hex: string;
  onPart: (part: number) => void;
  isPlugged: () => Promise<boolean>;
}

/**
 * Two kinds of Nano look the same but listen at different speeds. When nothing answers at one speed,
 * the other one is tried, so nobody has to know which one it is.
 */
export async function writeToNano(
  tool: Tool,
  job: WriteJob,
  first: Speed,
): Promise<{ ok: true; speed: Speed } | UploadProblem> {
  let problem: UploadProblem | undefined;
  for (const speed of [first, ...SPEEDS.filter((item) => item !== first)]) {
    const result = await writeToBoard(tool, job, speed);
    if (result.ok) return { ok: true, speed };
    problem = result;
    if (result.problem !== 'silent') break;
  }
  return problem!;
}

/** Writes a program into the board and reads it back to compare. */
export async function writeToBoard(
  tool: Tool,
  { port, hex, onPart, isPlugged }: WriteJob,
  speed: Speed = SPEEDS[0],
  chip: ChipName = 'atmega328p',
): Promise<{ ok: true } | UploadProblem> {
  if (!existsSync(tool.file)) return { ok: false, problem: 'missing', detail: tool.file };
  const board = ['-p', chip, '-c', WAYS[chip], '-P', port, '-b', String(speed)];
  const args = ['-v', ...board, '-D', '-U', 'flash:w:-:i'];
  const { code, out, err, ended } = await runProgram(tool.file, [...tool.args, ...args], {
    env: process.env,
    timeout: TIME_LIMIT,
    input: hex,
    onOutput: progressReader(onPart),
    ...(tool.folder ? { folder: tool.folder } : {}),
  }).result;
  if (code === 0 && ended === 'normally') return { ok: true };
  const detail = `${out}${err}`;
  return { ok: false, problem: problemOf(detail, await isPlugged()), detail };
}
