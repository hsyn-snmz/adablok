import type { GeneratedCode } from '@blocks/generator/program';
import type { CodeLine } from '@blocks/generator/writer';
import type { CompileProblem } from '@shared/compile-types';
import i18n from 'i18next';
import { useCode } from '../stores/code';
import { showMessage } from '../stores/message';

/** The block behind the first mistake the compiler found. Lines without a block give null. */
export function blockOfError(problem: CompileProblem, lines: CodeLine[]): { block: string; message: string } | null {
  for (const { line, message } of problem.errors) {
    const block = lines[line - 1]?.block;
    if (block) return { block, message };
  }
  return null;
}

/** Marks a block and brings it into view. */
export function markBlock(block: string, message?: string): void {
  const { editor } = useCode.getState();
  if (editor) {
    // The selection has a ring of its own, which would cover the mark.
    editor.reveal(block, false);
    editor.setRings(new Map([[block, 'problem']]));
  } else useCode.setState({ wanted: block });
  if (message) showMessage(message);
}

/** Shows the first unfinished block. True when there is none. */
export function isFinished(code: GeneratedCode | null): boolean {
  const first = code?.problems[0];
  if (!first) return true;
  markBlock(first.block, i18n.t('code.unfinished'));
  return false;
}
