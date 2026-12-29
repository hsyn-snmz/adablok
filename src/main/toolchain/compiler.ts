import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { ChipName } from '@parts/types';
import type { CompileError, CompileKind, CompileProblem, DebugInfo } from '@shared/compile-types';
import { readDebugInfo } from './debug-info';
import { cliEnvironment, cliPath, tempFolder, type ToolFolders } from './paths';
import { runProgram, type Running } from './process';

/** The serial monitor treats all boards alike. */
export const BOARD = 'arduino:avr:uno';
/** Boards with the same chip take the same program: a Nano gets the build of the Uno. */
const BOARDS: Record<ChipName, string> = { atmega328p: BOARD, atmega2560: 'arduino:avr:mega' };
const TIME_LIMIT = 60_000;
const REMEMBERED = 20;
/** Without link-time optimisation the program keeps its line numbers and global variables. */
const SIMULATION_FLAGS = ['compiler.cpp.extra_flags', 'compiler.c.extra_flags', 'compiler.c.elf.extra_flags'].flatMap(
  (property) => ['--build-property', `${property}=-fno-lto`],
);

/**
 * Keeps every loop and branch of the sketch, so the simulation can stop at each block; the usual optimisation
 * unrolls small loops and joins equal lines. Libraries stay as they are. No line is added: line numbers count.
 */
export function keepSteps(code: string): string {
  const lines = code.split('\n');
  const first = lines.findLastIndex((line) => /^\s*#/.test(line)) + 1;
  if (first >= lines.length) return code;
  lines[first] = `_Pragma("GCC optimize (\\"Og\\")") ${lines[first]!}`;
  return lines.join('\n');
}

export interface Compiled {
  ok: true;
  hex: string;
  debug: DebugInfo | null;
  /** Bytes used and available. */
  flash: { used: number; size: number };
  memory: { used: number; size: number };
  libraries: { name: string; folder: string }[];
}
export type Outcome = Compiled | CompileProblem;

interface CliReport {
  compiler_err?: string;
  error?: string;
  success?: boolean;
  builder_result?: {
    used_libraries?: { name: string; install_dir: string }[];
    executable_sections_size?: { name: string; size: number; max_size: number }[];
    diagnostics?: { severity: string; message: string; file: string; line?: number }[];
  };
}

/** Compiles sketches one after the other. A newer request ends the older ones. */
export class Compiler {
  private readonly done = new Map<string, Compiled>();
  private running: Running | null = null;
  private latest = 0;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly folders: ToolFolders) {
    rmSync(folders.work, { recursive: true, force: true, maxRetries: 3 });
  }

  compile(code: string, kind: CompileKind, chip: ChipName = 'atmega328p'): Promise<Outcome> {
    const key = createHash('sha256').update(`${kind}\n${chip}\n${code}`).digest('hex');
    const turn = ++this.latest;
    this.running?.cancel();
    const outcome = this.queue.then(async (): Promise<Outcome> => {
      const known = this.done.get(key);
      if (known) return known;
      if (turn !== this.latest) return { ok: false, problem: 'cancelled', errors: [], detail: '' };
      const first = kind === 'simulation' ? keepSteps(code) : code;
      let result = await this.build(first, kind, chip);
      // Nothing is wrong with the program when no reason is given, so it gets a second chance.
      if (!result.ok && result.problem === 'failed' && turn === this.latest)
        result = await this.build(first, kind, chip);
      // The easier program is a little longer; what fits the board must also run here.
      if (kind === 'simulation' && !result.ok && result.problem === 'tooLong')
        result = await this.build(code, kind, chip);
      if (result.ok) {
        this.done.set(key, result);
        if (this.done.size > REMEMBERED) this.done.delete(this.done.keys().next().value!);
      }
      return result;
    });
    this.queue = outcome.catch(() => undefined);
    return outcome;
  }

  cancel(): void {
    this.latest++;
    this.running?.cancel();
  }

  private async build(code: string, kind: CompileKind, chip: ChipName): Promise<Outcome> {
    const cli = cliPath(this.folders);
    const fail = (problem: CompileProblem['problem'], detail: string, errors: CompileError[] = []): CompileProblem => ({
      ok: false,
      problem,
      errors,
      detail,
    });
    if (!existsSync(cli)) return fail('missing', cli);
    const sketch = join(this.folders.work, chip, kind, 'sketch');
    const build = join(this.folders.work, chip, kind, 'build');
    mkdirSync(sketch, { recursive: true });
    mkdirSync(tempFolder(this.folders), { recursive: true });
    writeFileSync(join(sketch, 'sketch.ino'), code, 'utf8');

    const flags = kind === 'simulation' ? SIMULATION_FLAGS : [];
    this.running = runProgram(
      cli,
      ['compile', '--fqbn', BOARDS[chip], '--build-path', build, '--json', ...flags, sketch],
      {
        env: cliEnvironment(this.folders),
        timeout: TIME_LIMIT,
      },
    );
    const { out, err, ended } = await this.running.result;
    this.running = null;
    if (ended !== 'normally') {
      // Half-written files must not be reused.
      rmSync(build, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
      return fail(ended, '');
    }

    let report: CliReport;
    try {
      report = JSON.parse(out) as CliReport;
    } catch {
      return fail('failed', out + err);
    }
    const { used_libraries = [], executable_sections_size = [], diagnostics = [] } = report.builder_result ?? {};
    const size = (name: string) => {
      const found = executable_sections_size.find((section) => section.name === name);
      return { used: found?.size ?? 0, size: found?.max_size ?? 0 };
    };
    const [flash, memory] = [size('text'), size('data')];
    if (!report.success) {
      const text = report.compiler_err || report.error || err;
      if (flash.used > flash.size) return fail('tooLong', text);
      if (memory.used > memory.size) return fail('tooMuchMemory', text);
      const errors = diagnostics
        .filter((item) => item.severity !== 'WARNING' && basename(item.file) === 'sketch.ino' && item.line)
        .map((item) => ({ line: item.line!, message: item.message.split('\n')[0]! }));
      return fail(diagnostics.length > 0 ? 'code' : 'failed', text, errors);
    }
    return {
      ok: true,
      hex: readFileSync(join(build, 'sketch.ino.hex'), 'utf8'),
      debug: kind === 'simulation' ? await readDebugInfo(this.folders, join(build, 'sketch.ino.elf')) : null,
      flash,
      memory,
      libraries: used_libraries.map((library) => ({ name: library.name, folder: library.install_dir })),
    };
  }
}
