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
/** The same page in the other language: the English pages are at the top, the Turkish ones in `tr/`. */
export function addressIn(code: SiteLanguage): string {
  const name = location.pathname.split('/').pop()!;
  const here = document.documentElement.lang;
  return (code === here ? './' : code === 'tr' ? './tr/' : '../') + name;
}
/** The language of this address. Who asks for another one, or first comes with a Turkish browser, is sent on. */
export async function firstLanguage(): Promise<SiteLanguage> {
  const here: SiteLanguage = document.documentElement.lang === 'tr' ? 'tr' : 'en';
  const asked = new URLSearchParams(location.search).get('lang');
  let wanted: SiteLanguage = here;
  if (known(asked)) wanted = asked;
  else if (here === 'en' && !document.referrer.startsWith(new URL('./', location.href).href)) {
    wanted = pickLanguage(navigator.language);
    try {
      const kept = localStorage.getItem(KEY);
      if (known(kept)) wanted = kept;
    } catch {
      // Some browsers refuse to keep anything.
    }
  }
  if (wanted === here) return here;
  location.replace(addressIn(wanted) + location.hash);
  return new Promise(() => undefined);
}
export function keepLanguage(code: SiteLanguage): void {
  try {
    localStorage.setItem(KEY, code);
  } catch {
    // It is only a comfort.
  }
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
}
