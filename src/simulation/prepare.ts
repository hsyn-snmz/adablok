import type { GeneratedCode } from '@blocks/generator/program';
import type { DebugInfo } from '@shared/compile-types';
import type { SimulationStart } from './protocol';

/** Joins what the compiler says about addresses with the blocks and variables of the program. */
export function watchList(
  code: Pick<GeneratedCode, 'text' | 'lines' | 'commands' | 'variables'> | null,
  debug: DebugInfo,
): Pick<SimulationStart, 'marks' | 'blocks' | 'idle' | 'waits' | 'variables'> {
  const commands = new Set(code?.commands);
  const numbers = new Map<string, number>();
  const marks: SimulationStart['marks'] = [];
  for (const [address, line] of debug.lines) {
    const block = code?.lines[line - 1]?.block;
    if (!block || !commands.has(block)) continue;
    if (!numbers.has(block)) numbers.set(block, numbers.size + 1);
    marks.push([address, numbers.get(block)!]);
  }
  // A loop with nothing inside waits for something; stopping at each of its rounds would help nobody.
  const lines = code?.text.split('\n') ?? [];
  const idle = lines.flatMap((line, index) => {
    const number = numbers.get(code?.lines[index]?.block ?? '');
    const empty = line.endsWith('{') && lines[index + 1]?.trim().startsWith('}');
    return number && empty ? [number] : [];
  });
  const variables = (code?.variables ?? []).flatMap((variable) => {
    const symbol = debug.symbols.find((item) => item.name === variable.name);
    return symbol ? [{ ...variable, address: symbol.address, size: symbol.size }] : [];
  });
  return { marks, blocks: [...numbers.keys()], idle, waits: debug.waits, variables };
}
