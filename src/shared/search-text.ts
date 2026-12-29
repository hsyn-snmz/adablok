/** Text as it is compared in a search: small letters, no accents, one kind of apostrophe. */
export const searchText = (text: string, language: string): string =>
  text
    .toLocaleLowerCase(language)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/’/g, "'")
    .replace(/ß/g, 'ss')
    .replace(/œ/g, 'oe');
