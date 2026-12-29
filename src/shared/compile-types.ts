/** Builds for the simulation keep line numbers and variables; the board gets the normal build. */
export type CompileKind = 'simulation' | 'upload';

export interface CompileError {
  /** Line of the sketch, counted from 1. */
  line: number;
  message: string;
}
export interface CompileProblem {
  ok: false;
  /**
   * `code`: the sketch has mistakes. `missing`: the compiler is not installed.
   * `tooLong` and `tooMuchMemory`: the chip has no room for the program or its variables.
   */
  problem: 'code' | 'cancelled' | 'timeout' | 'missing' | 'failed' | 'tooLong' | 'tooMuchMemory';
  errors: CompileError[];
  /** What the compiler said, for copying. */
  detail: string;
}
/** Where the program and its global variables lie in the chip. Only for the simulation. */
export interface DebugInfo {
  /** Address of the first instruction of a line of the sketch. */
  lines: [address: number, line: number][];
  /** Addresses inside `delay` that ask for the time. */
  waits: number[];
  symbols: { name: string; address: number; size: number }[];
}
export type CompileResult =
  | {
      ok: true;
      debug: DebugInfo | null;
      hex: string;
      flash: { used: number; size: number };
      memory: { used: number; size: number };
    }
  | CompileProblem;

/** What to do when the folder is already there. */
export type ExportMode = 'ask' | 'replace' | 'rename';
export type ExportResult = { state: 'saved' | 'exists'; name: string } | { state: 'cancelled' } | CompileProblem;
