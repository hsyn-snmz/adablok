import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { DriverResult } from '@shared/board-types';
import { runProgram } from './process';

/** Exit code of the script when the user says no to the question of Windows. */
const REFUSED = 1223;
const RESTART = 3010;
/** The newest driver is already there. */
const NOTHING_TO_DO = 259;

/** Windows asks for permission; the path goes through the environment, so its letters need no care. */
const SCRIPT = `
$ErrorActionPreference = 'Stop'
try {
  $file = '"' + $env:DRIVER_FILE + '"'
  $run = Start-Process -FilePath "$env:SystemRoot\\System32\\pnputil.exe" -ArgumentList '/add-driver', $file, '/install' -Verb RunAs -WindowStyle Hidden -Wait -PassThru
  exit $run.ExitCode
} catch {
  $reason = $_.Exception
  while ($reason) {
    if ($reason.NativeErrorCode -eq ${REFUSED}) { exit ${REFUSED} }
    $reason = $reason.InnerException
  }
  exit 1
}`;

export function driverResult(code: number | null): DriverResult {
  if (code === 0 || code === NOTHING_TO_DO) return 'installed';
  if (code === RESTART) return 'restart';
  return code === REFUSED ? 'cancelled' : 'failed';
}

/** Installs the driver for clone boards that comes with the app. */
export async function installDriver(folder: string): Promise<DriverResult> {
  const file = join(folder, 'CH341SER.INF');
  if (process.platform !== 'win32' || !existsSync(file)) return 'failed';
  const shell = join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32/WindowsPowerShell/v1.0/powershell.exe');
  const encoded = Buffer.from(SCRIPT, 'utf16le').toString('base64');
  const args = ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded];
  const { code } = await runProgram(shell, args, { env: { ...process.env, DRIVER_FILE: file }, timeout: 300_000 })
    .result;
  return driverResult(code);
}
