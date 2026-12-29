import { execFile, spawn } from 'node:child_process';

export interface RunResult {
  code: number | null;
  out: string;
  err: string;
  ended: 'normally' | 'timeout' | 'cancelled';
}
export interface Running {
  result: Promise<RunResult>;
  cancel(): void;
}

/** Runs a program without a window. Cancelling also ends the programs it has started. */
export function runProgram(
  file: string,
  args: string[],
  options: {
    env: NodeJS.ProcessEnv;
    timeout: number;
    onOutput?: (text: string) => void;
    folder?: string;
    input?: string;
  },
): Running {
  const child = spawn(file, args, {
    env: options.env,
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
    ...(options.folder ? { cwd: options.folder } : {}),
  });
  // A program may end before it has read everything.
  child.stdin.on('error', () => {});
  child.stdin.end(options.input ?? '');
  const texts = { out: '', err: '' };
  let ended: RunResult['ended'] = 'normally';
  const stop = (reason: RunResult['ended']) => {
    if (child.exitCode !== null || ended !== 'normally') return;
    ended = reason;
    if (process.platform === 'win32' && child.pid)
      execFile('taskkill', ['/pid', String(child.pid), '/T', '/F'], () => {});
    else child.kill('SIGKILL');
  };
  const timer = setTimeout(() => stop('timeout'), options.timeout);
  child.stdout.setEncoding('utf8').on('data', (text: string) => {
    texts.out += text;
    options.onOutput?.(text);
  });
  child.stderr.setEncoding('utf8').on('data', (text: string) => {
    texts.err += text;
    options.onOutput?.(text);
  });
  const result = new Promise<RunResult>((resolve) => {
    let done = false;
    const finish = (code: number | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve({ code, ...texts, ended });
    };
    child.on('error', (error) => {
      texts.err += String(error);
      finish(null);
    });
    child.on('close', finish);
  });
  return { result, cancel: () => stop('cancelled') };
}
