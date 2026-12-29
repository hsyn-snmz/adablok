import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { ZodType } from 'zod';

/** Writes to a temporary file first, so a crash never leaves half a file behind. */
export function writeFileSafely(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  const temporary = `${path}.tmp`;
  writeFileSync(temporary, text, { encoding: 'utf8', flush: true });
  renameSync(temporary, path);
}

/** Reads and checks a JSON file. A damaged file is kept as `.broken` and the fallback is used. */
export function readJsonFile<T>(path: string, schema: ZodType<T>, fallback: () => T): T {
  if (!existsSync(path)) return fallback();
  try {
    return schema.parse(JSON.parse(readFileSync(path, 'utf8')));
  } catch {
    try {
      copyFileSync(path, `${path}.broken`);
    } catch {
      // Without the copy the app can still start with the fallback.
    }
    return fallback();
  }
}
