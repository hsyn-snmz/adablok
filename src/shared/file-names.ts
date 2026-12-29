const RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)$/i;

/** Turns a project name into a file name that Windows accepts. */
export function safeFileName(name: string): string {
  const clean = name
    .normalize('NFC')
    // eslint-disable-next-line no-control-regex
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/, '')
    .slice(0, 80);
  if (clean === '') return 'project';
  return RESERVED.test(clean.split('.')[0]!) ? `${clean}_` : clean;
}

/** Adds the first free number when the name is taken: `Alarm`, `Alarm 2`, `Alarm 3`. */
export function uniqueName(name: string, isTaken: (name: string) => boolean): string {
  if (!isTaken(name)) return name;
  const [, base = name, number] = /^(.*?)(?: (\d+))?$/.exec(name) ?? [];
  for (let next = number ? Number(number) + 1 : 2; ; next++) {
    const candidate = `${base} ${next}`;
    if (!isTaken(candidate)) return candidate;
  }
}
