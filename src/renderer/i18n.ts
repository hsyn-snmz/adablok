import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

type Texts = { app: { language: string } } & Record<string, unknown>;

// Every file in src/locales is a language; adding a file is enough to add one.
const files = import.meta.glob<Texts>('../locales/*.json', { eager: true, import: 'default' });
const resources = Object.fromEntries(
  Object.entries(files).map(([path, texts]) => [path.replace(/^.*\/|\.json$/g, ''), { translation: texts }]),
);

export const languages = Object.entries(resources)
  .map(([code, { translation }]) => ({ code, name: translation.app.language }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));

export const pickLanguage = (system: string): string => {
  const code = system.toLowerCase().split('-')[0]!;
  return code in resources ? code : 'en';
};

export async function changeLanguage(code: string): Promise<void> {
  if (!i18next.isInitialized) {
    await i18next.use(initReactI18next).init({
      resources,
      lng: code in resources ? code : 'en',
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
    });
  } else if (i18next.language !== code) {
    await i18next.changeLanguage(code);
  }
  document.documentElement.lang = i18next.language;
}
