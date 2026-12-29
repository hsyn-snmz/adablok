import type { TFunction } from 'i18next';

type Pair = [name: string, text: string];
export interface PageText {
  title: string;
  short: string;
  /** More words for the search. */
  find: string;
  intro: string;
  /** One line under each scene. */
  scenes: string[];
  pins?: Pair[];
  steps?: string[];
  care: string;
  trouble: Pair[];
  deeper: Pair[];
}

export const pageText = (t: TFunction, id: string): PageText =>
  t(`library.pages.${id}`, { returnObjects: true }) as unknown as PageText;

/** Words of the glossary are written as `[[current|flowing]]` in the texts. */
const LINK = /\[\[(\w+)\|([^\]]+)\]\]/g;
export const plain = (text: string): string => text.replace(LINK, '$2');
export function pieces(text: string): (string | { word: string; text: string })[] {
  const found: (string | { word: string; text: string })[] = [];
  let from = 0;
  for (const match of text.matchAll(LINK)) {
    if (match.index > from) found.push(text.slice(from, match.index));
    found.push({ word: match[1]!, text: match[2]! });
    from = match.index + match[0].length;
  }
  if (from < text.length) found.push(text.slice(from));
  return found;
}

/** Everything that is written on a page, for the search. */
export const allWords = (page: PageText): string =>
  plain(
    [
      ...[page.find, page.intro, page.care, ...page.scenes, ...(page.steps ?? [])],
      ...[...(page.pins ?? []), ...page.trouble, ...page.deeper].flat(),
    ].join(' '),
  );
