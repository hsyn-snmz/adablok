import { spawn, type ChildProcess } from 'node:child_process';
import type { Board } from '@shared/board-types';
import type { Tool } from './paths';

const OFFICIAL = ['2341', '2A03'];
/** Makers of the USB chips on clones and on older Nanos (CH340 and FTDI). */
const USB_CHIPS = ['1A86', '0403'];
const LONGEST_REST = 30_000;

interface PortEvent {
  eventType: string;
  port?: { address: string; properties?: { vid?: string } };
}

/** The tool writes JSON objects one after the other, over several lines. */
export class JsonStream {
  private text = '';

  /** The objects that are complete now. */
  add(text: string): unknown[] {
    const found: unknown[] = [];
    let start = 0;
    let depth = 0;
    let quoted = false;
    this.text += text;
    for (let at = 0; at < this.text.length; at++) {
      const sign = this.text[at];
      if (quoted) {
        if (sign === '\\') at++;
        else if (sign === '"') quoted = false;
      } else if (sign === '"') quoted = true;
      else if (sign === '{') depth++;
      else if (sign === '}' && --depth === 0) {
        found.push(JSON.parse(this.text.slice(start, at + 1)));
        start = at + 1;
      }
    }
    this.text = this.text.slice(start);
    return found;
  }
}

export function boardOf({ port }: PortEvent): Board | null {
  const maker = port?.properties?.vid?.replace(/^0x/i, '').toUpperCase() ?? '';
  if (!port) return null;
  if (OFFICIAL.includes(maker)) return { port: port.address, kind: 'arduino' };
  return USB_CHIPS.includes(maker) ? { port: port.address, kind: 'maybe' } : null;
}

/**
 * Watches which boards are plugged in. The serial search of arduino-cli is used on its own:
 * `arduino-cli board list` would also search the network.
 */
export class BoardSearch {
  private readonly boards = new Map<string, Board>();
  private child: ChildProcess | null = null;
  private timer: NodeJS.Timeout | undefined;
  private rest = 1000;
  private stopped = false;

  constructor(
    private readonly tool: Tool,
    private readonly onChange: (boards: Board[]) => void,
  ) {
    this.start();
  }

  /** Real Arduino boards come first. */
  list(): Board[] {
    return [...this.boards.values()].sort((a, b) =>
      a.kind === b.kind ? a.port.localeCompare(b.port, 'en', { numeric: true }) : a.kind === 'arduino' ? -1 : 1,
    );
  }

  stop(): void {
    this.stopped = true;
    clearTimeout(this.timer);
    this.child?.kill();
  }

  private start(): void {
    const child = spawn(this.tool.file, this.tool.args, { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
    this.child = child;
    const stream = new JsonStream();
    child.stdout.setEncoding('utf8').on('data', (text: string) => {
      try {
        for (const event of stream.add(text) as PortEvent[]) this.see(event);
      } catch {
        child.kill();
      }
    });
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      if (this.stopped) return;
      this.boards.clear();
      this.onChange([]);
      this.timer = setTimeout(() => this.start(), this.rest);
      this.rest = Math.min(LONGEST_REST, this.rest * 2);
    };
    child.on('error', end);
    child.on('close', end);
    // Writing to a program that has just ended is not a problem of its own.
    child.stdin.on('error', () => {});
    child.stdin.write('HELLO 1 "board-search"\nSTART_SYNC\n');
  }

  private see(event: PortEvent): void {
    if (event.eventType === 'start_sync') this.rest = 1000;
    if (!event.port) return;
    const board = boardOf(event);
    if (event.eventType === 'add' && board) this.boards.set(board.port, board);
    else if (event.eventType !== 'remove' || !this.boards.delete(event.port.address)) return;
    this.onChange(this.list());
  }
}
