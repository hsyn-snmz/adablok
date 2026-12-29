import i18n from 'i18next';
import { create } from 'zustand';
import { codeOf } from '@blocks/workspace';
import type { Board, UploadProblem } from '@shared/board-types';
import { boardOf } from '@shared/circuit/board';
import type { Issue } from '@shared/checks';
import type { CompileProblem } from '@shared/compile-types';
import { blockOfError, markBlock } from '../code/code-problems';
import { issuesOf } from './checks';
import { clearGraph, graphs } from './graph';
import { showMessage } from './message';
import { switchSection, useProject } from './project';
import { lastLines } from './serial-text';
import { firstUnfinished, openSerial, useSimulation } from './simulation';

/** The window that is open. */
export type UploadWindow =
  | { type: 'noBoard' }
  | { type: 'blocked'; issues: Issue[] }
  | { type: 'warning'; issues: Issue[] }
  | { type: 'choose' }
  | { type: 'working'; step: 'preparing' | 'sending'; part: number }
  | { type: 'done'; writesSerial: boolean }
  | { type: 'problem'; problem: UploadProblem; board: Board | undefined }
  | { type: 'compiler'; problem: CompileProblem };

interface BoardState {
  boards: Board[];
  window: UploadWindow | null;
  /** The serial panel shows the board instead of the simulation. */
  listening: boolean;
  serial: string;
  /** The connection ended by itself, because another program has the port or the cable is out. */
  lost: boolean;
  installing: boolean;
}

export const useBoard = create<BoardState>(() => ({
  boards: [],
  window: null,
  listening: false,
  serial: '',
  lost: false,
  installing: false,
}));

const show = (window: UploadWindow | null) => useBoard.setState({ window });
export const closeUpload = () => show(null);

/** Follows the boards for as long as the app is open. The serial panel shows what was started last. */
export function watchBoards(): void {
  const set = (boards: Board[]) => useBoard.setState({ boards });
  window.api.board.onChange(set);
  void window.api.board.list().then(set);
  window.api.board.onProgress((progress) => {
    if (useBoard.getState().window?.type !== 'working') return;
    show({ type: 'working', step: progress.step, part: progress.step === 'sending' ? progress.part : 0 });
  });
  useSimulation.subscribe(({ state }, before) => {
    if (state === 'running' && before.state !== 'running') useBoard.setState({ listening: false });
  });
  window.api.board.onSerial((news) => {
    if ('closed' in news) useBoard.setState({ lost: true });
    else {
      graphs.board.write(news.text, performance.now());
      useBoard.setState(({ serial }) => ({ serial: lastLines(serial + news.text.replaceAll('\r', '')) }));
    }
  });
}

/** `accepted`: the user has seen the warnings. */
export async function upload({ accepted = false, port }: { accepted?: boolean; port?: string } = {}): Promise<void> {
  const project = useProject.getState().project!;
  const code = codeOf(project);
  const unfinished = firstUnfinished(code);
  if (unfinished) {
    show(null);
    switchSection('code');
    markBlock(unfinished, i18n.t('code.unfinished'));
    return;
  }
  const issues = issuesOf(project);
  const stops = issues.filter((issue) => issue.level === 'stop');
  if (stops.length > 0) return show({ type: 'blocked', issues: stops });

  // The list may be older than the click by a moment.
  const boards = await window.api.board.list();
  useBoard.setState({ boards });
  if (boards.length === 0) return show({ type: 'noBoard' });
  if (issues.length > 0 && !accepted) return show({ type: 'warning', issues });
  const board = port ? boards.find((item) => item.port === port) : boards[0];
  if (boards.length > 1 && !port) return show({ type: 'choose' });
  if (!board) return show({ type: 'noBoard' });

  show({ type: 'working', step: 'preparing', part: 0 });
  const result = await window.api.board.upload(code.text, board.port, boardOf(project)!.type);
  if (result.ok) useBoard.setState({ listening: true });
  // The user cancelled.
  if (useBoard.getState().window?.type !== 'working') return;
  if (result.ok) return show({ type: 'done', writesSerial: /\bSerial\.(print|write)/.test(code.text) });
  if ('errors' in result) {
    const mistake = blockOfError(result, code.lines);
    if (mistake) {
      show(null);
      switchSection('code');
      return markBlock(mistake.block, i18n.t('code.codeProblem', { message: mistake.message }));
    }
    return show(result.problem === 'cancelled' ? null : { type: 'compiler', problem: result });
  }
  show({ type: 'problem', problem: result, board });
}

export function cancelUpload(): void {
  show(null);
  void window.api.tools.cancel();
}

/** The speed the program sets for the serial monitor. */
export function serialSpeed(): number {
  const { project } = useProject.getState();
  const found = project && /\bSerial\.begin\((\d+)/.exec(codeOf(project).text);
  return found ? Number(found[1]) : 9600;
}
/** Shows what the board writes, in the panel of the simulation section. */
export function listenToBoard(): void {
  show(null);
  clearGraph('board');
  useBoard.setState({ listening: true, serial: '' });
  openSerial(true);
  switchSection('simulation');
}
export async function connectSerial(port: string): Promise<void> {
  useBoard.setState({ lost: false });
  await window.api.board.openSerial(port, serialSpeed()).catch(() => useBoard.setState({ lost: true }));
}

export async function installDriver(): Promise<void> {
  if (useBoard.getState().installing) return;
  useBoard.setState({ installing: true });
  const result = await window.api.board.installDriver().catch(() => 'failed' as const);
  useBoard.setState({ installing: false });
  showMessage(i18n.t(`driver.${result}`));
}
