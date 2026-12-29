import type { ReactNode } from 'react';

const TOKENS =
  /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(^\s*#\w+)|\b(\d+(?:\.\d+)?(?:UL|L)?)\b|\b(void|int|long|unsigned|float|double|bool|byte|char|String|const|static|volatile|if|else|for|while|do|switch|case|default|break|continue|return|struct|enum|class|true|false|HIGH|LOW|OUTPUT|INPUT|INPUT_PULLUP)\b|\b([A-Za-z_]\w*)(?=\()/g;
const KINDS = ['note', 'text', 'head', 'number', 'word', 'call'];

/** One line of C++ with coloured words. */
export function highlight(line: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of line.matchAll(TOKENS)) {
    if (match.index > end) parts.push(line.slice(end, match.index));
    const kind = KINDS[match.slice(1).findIndex((group) => group !== undefined)];
    parts.push(
      <span key={match.index} className={`cpp-${kind}`}>
        {match[0]}
      </span>,
    );
    end = match.index + match[0].length;
  }
  parts.push(line.slice(end));
  return parts;
}
