import type { CompileResult } from '@shared/compile-types';

let program: CompileResult | null = null;
export const setProgram = (result: CompileResult): void => void (program = result);

// The simulation of the app asks its window for the compiler. Here the programs are compiled already.
Object.assign(window, {
  api: {
    tools: { compile: async () => program, cancel: async () => undefined },
    projects: { save: async (json: string) => JSON.parse(json) as unknown, list: async () => [] },
    settings: { update: async () => undefined },
    board: { closeSerial: async () => undefined, sendSerial: async () => undefined },
  },
});
