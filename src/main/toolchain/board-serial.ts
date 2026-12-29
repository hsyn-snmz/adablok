import { execFile, spawn, type ChildProcess } from 'node:child_process';
import type { BoardSerial } from '@shared/board-types';
import { BOARD } from './compiler';
import type { Tool } from './paths';

const EVERY = 60;
const LONGEST = 100_000;

/** The connection with a running board. There is at most one. */
export class SerialConnection {
  private child: ChildProcess | null = null;
  private ended: Promise<void> = Promise.resolve();

  constructor(
    private readonly tool: Tool,
    private readonly env: NodeJS.ProcessEnv,
    private readonly tell: (news: BoardSerial) => void,
  ) {}

  async open(port: string, speed: number): Promise<void> {
    await this.close();
    const args = [
      'monitor',
      '-b',
      BOARD,
      '-p',
      port,
      '-l',
      'serial',
      '--config',
      `baudrate=${speed}`,
      '--quiet',
      '--raw',
    ];
    const child = spawn(this.tool.file, [...this.tool.args, ...args], {
      env: this.env,
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'ignore'],
    });
    this.child = child;
    let waiting = '';
    let timer: NodeJS.Timeout | undefined;
    const flush = () => {
      clearTimeout(timer);
      timer = undefined;
      if (waiting && this.child === child) this.tell({ text: waiting });
      waiting = '';
    };
    child.stdin.on('error', () => {});
    child.stdout.setEncoding('utf8').on('data', (text: string) => {
      // A board that writes without a break must not fill the memory.
      waiting = (waiting + text).slice(-LONGEST);
      timer ??= setTimeout(flush, EVERY);
    });
    this.ended = new Promise((resolve) => {
      const end = () => {
        flush();
        if (this.child === child) {
          this.child = null;
          this.tell({ closed: true });
        }
        resolve();
      };
      child.on('error', end);
      child.on('close', end);
    });
  }

  send(text: string): void {
    this.child?.stdin?.write(`${text}\n`);
  }

  /** Ends when the port is free again. */
  async close(): Promise<void> {
    const { child } = this;
    this.child = null;
    if (child?.pid) {
      if (process.platform === 'win32') execFile('taskkill', ['/pid', String(child.pid), '/T', '/F'], () => {});
      else child.kill();
    }
    await this.ended;
  }
}
