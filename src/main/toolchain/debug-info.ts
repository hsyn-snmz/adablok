import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { DebugInfo } from '@shared/compile-types';
import type { ToolFolders } from './paths';
import { runProgram } from './process';

/** Reads the line table and the global variables out of a compiled sketch. */
export async function readDebugInfo({ arduino }: ToolFolders, elf: string): Promise<DebugInfo> {
  const compilers = join(arduino, 'data', 'packages', 'arduino', 'tools', 'avr-gcc');
  const bin = join(compilers, readdirSync(compilers)[0]!, 'bin');
  const run = async (tool: string, ...args: string[]) => {
    const file = join(bin, process.platform === 'win32' ? `${tool}.exe` : tool);
    return (await runProgram(file, [...args, elf], { env: process.env, timeout: 20_000 }).result).out;
  };
  const [lines, symbols, code] = await Promise.all([
    run('avr-objdump', '--dwarf=decodedline'),
    run('avr-nm', '-S', '-C'),
    run('avr-objdump', '-d', '-C'),
  ]);
  return { lines: parseLines(lines), symbols: parseSymbols(symbols), waits: findWaits(code) };
}

export const parseLines = (text: string): DebugInfo['lines'] =>
  [...text.matchAll(/^sketch\.ino\s+(\d+)\s+0x([0-9a-f]+)/gm)].map((match) => [
    parseInt(match[2]!, 16),
    Number(match[1]),
  ]);

/** Finds the calls to `micros` inside `delay`. */
export function findWaits(code: string): number[] {
  const body = /^[0-9a-f]+ <delay>:\r?\n([\s\S]*?)(?:\r?\n\r?\n|$(?![\s\S]))/m.exec(code)?.[1] ?? '';
  // The first call only remembers when the waiting began.
  return [...body.matchAll(/^\s*([0-9a-f]+):.*<micros>/gm)].slice(1).map((match) => parseInt(match[1]!, 16));
}

/** RAM starts at 0x800000 in the file. */
export const parseSymbols = (text: string): DebugInfo['symbols'] =>
  [...text.matchAll(/^00(8[0-9a-f]{5}) ([0-9a-f]{8}) [bBdD] (\w+)$/gm)].map((match) => ({
    name: match[3]!,
    address: parseInt(match[1]!, 16) - 0x800000,
    size: parseInt(match[2]!, 16),
  }));
