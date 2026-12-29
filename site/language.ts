import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { SITE_LANGUAGES, type SiteLanguage } from './programs';

// It takes the place of src/renderer/i18n.ts on the page: every language is a file of its own.
const files = import.meta.glob<Record<string, unknown>>('../src/locales/*.json', { import: 'default' });
export const LANGUAGES = [
  { code: 'tr', name: 'Türkçe' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'pt', name: 'Português' },
  { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' },
];
export const languages = LANGUAGES;

const KEY = 'adablok-language';
const known = (code: string | null | undefined): code is SiteLanguage => SITE_LANGUAGES.includes(code as SiteLanguage);
export const pickLanguage = (system: string): SiteLanguage => {
  const code = system.toLowerCase().split('-')[0];
  return known(code) ? code : 'en';
};
export function firstLanguage(): SiteLanguage {
  const asked = new URLSearchParams(location.search).get('lang');
  if (known(asked)) return asked;
  try {
    const kept = localStorage.getItem(KEY);
    if (known(kept)) return kept;
  } catch {
    // Some browsers refuse to keep anything.
  }
  return pickLanguage(navigator.language);
}

export async function loadLanguage(code: string): Promise<void> {
  if (i18next.isInitialized && i18next.hasResourceBundle(code, 'translation')) return;
  const texts = await files[`../src/locales/${code}.json`]!();
  if (i18next.isInitialized) i18next.addResourceBundle(code, 'translation', texts);
  else
    await i18next.use(initReactI18next).init({
      resources: { [code]: { translation: texts } },
      lng: code,
      fallbackLng: false,
      interpolation: { escapeValue: false },
    });
}
export async function changeLanguage(code: string): Promise<void> {
  await loadLanguage(code);
  if (i18next.language !== code) await i18next.changeLanguage(code);
  document.documentElement.lang = code;
  try {
    localStorage.setItem(KEY, code);
  } catch {
    // It is only a comfort.
  }
}
