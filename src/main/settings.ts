import { defaultSettings, settingsSchema, type Settings } from '@shared/settings-schema';
import { readJsonFile, writeFileSafely } from './json-file';

export class SettingsStore {
  private current: Settings;

  constructor(private readonly path: string) {
    this.current = readJsonFile<Settings>(path, settingsSchema, defaultSettings);
  }

  get(): Settings {
    return this.current;
  }

  update(patch: { [key in keyof Settings]?: Settings[key] | undefined }): Settings {
    const next = settingsSchema.parse({ ...this.current, ...patch });
    writeFileSafely(this.path, `${JSON.stringify(next, null, 2)}\n`);
    this.current = next;
    return next;
  }
}
