import { create } from 'zustand';
import { setBlockLook } from '@blocks/look';
import { defaultSettings, type Settings, type SettingsPatch } from '@shared/settings-schema';
import { changeLanguage, pickLanguage } from '../i18n';

interface SettingsState {
  settings: Settings;
  version: string;
  load: () => Promise<void>;
  update: (patch: SettingsPatch) => Promise<void>;
}

async function apply(settings: Settings, systemLanguage = 'en') {
  document.documentElement.dataset['size'] = settings.size;
  setBlockLook(settings.blockLook);
  await changeLanguage(settings.language ?? pickLanguage(systemLanguage));
}

export const useSettings = create<SettingsState>((set, get) => ({
  settings: defaultSettings(),
  version: '',
  load: async () => {
    const [settings, info] = await Promise.all([window.api.settings.get(), window.api.app.info()]);
    const language = settings.language ?? pickLanguage(info.systemLanguage);
    set({ settings: { ...settings, language }, version: info.version });
    await apply({ ...settings, language });
  },
  update: async (patch) => {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    await apply(settings);
    await window.api.settings.update(patch);
  },
}));
