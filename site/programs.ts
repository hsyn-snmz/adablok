/** Ready projects that run on the page. The first one is the circuit at the top. */
export const HERO = 'parkingLights';
export const LAB = ['piano', 'joystick', 'threeKnobs', 'rainbow', 'codeLock'] as const;
export const SITE_LANGUAGES = ['tr', 'en'] as const;
export type SiteLanguage = (typeof SITE_LANGUAGES)[number];

/** Puts the words of a language into a ready project, as the app does it when an example opens. */
export const withWords = <T>(project: T, word: (key: string) => string): T =>
  JSON.parse(JSON.stringify(project).replace(/"\$(\w+)"/g, (_, key: string) => JSON.stringify(word(key)))) as T;
