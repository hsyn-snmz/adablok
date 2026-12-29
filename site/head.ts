import type { Plugin } from 'vite';

/** What search engines and shared links show of each page. Both languages have addresses of their own. */
export const ADDRESS = 'https://hsyn-snmz.github.io/adablok/';
export const PAGES = {
  '': {
    en: [
      'Adablok – Arduino block coding and circuit simulator',
      'Build an Arduino circuit, code it with blocks, watch it run in the simulation, then upload it to a real board. Free, open source, works offline.',
    ],
    tr: [
      'Adablok – Arduino blok kodlama ve devre simülasyonu',
      'Arduino devreni kur, bloklarla kodla, simülasyonda çalışmasını izle, sonra gerçek karta yükle. Ücretsiz, açık kaynak, internetsiz çalışır.',
    ],
  },
  'blocks.html': {
    en: [
      'All Arduino blocks explained, with C++ – Adablok',
      'Every Arduino block of Adablok: what it does, where you use it, a small example and the same program in C++.',
    ],
    tr: [
      'Arduino blokları: açıklamaları ve C++ kodları – Adablok',
      'Adablok’taki bütün Arduino blokları: ne yapar, nerede kullanılır, küçük bir örnek ve aynı programın C++ hâli.',
    ],
  },
} as const;
type Name = keyof typeof PAGES;
const NAMES = Object.keys(PAGES) as Name[];
const addressOf = (name: Name, language: 'en' | 'tr') => `${ADDRESS}${language === 'tr' ? 'tr/' : ''}${name}`;

export function heads(): Plugin {
  return {
    name: 'site-heads',
    transformIndexHtml(html, { path }) {
      const language = path.includes('/tr/') ? 'tr' : 'en';
      const name: Name = path.endsWith('blocks.html') ? 'blocks.html' : '';
      const [title, description] = PAGES[name][language];
      const address = addressOf(name, language);
      const meta = (attrs: Record<string, string>) => ({ tag: 'meta', attrs, injectTo: 'head' as const });
      const link = (attrs: Record<string, string>) => ({ tag: 'link', attrs, injectTo: 'head' as const });
      return {
        html,
        tags: [
          { tag: 'title', children: title, injectTo: 'head' },
          meta({ name: 'description', content: description }),
          link({ rel: 'canonical', href: address }),
          link({ rel: 'alternate', hreflang: 'en', href: addressOf(name, 'en') }),
          link({ rel: 'alternate', hreflang: 'tr', href: addressOf(name, 'tr') }),
          link({ rel: 'alternate', hreflang: 'x-default', href: addressOf(name, 'en') }),
          meta({ property: 'og:title', content: title }),
          meta({ property: 'og:description', content: description }),
          meta({ property: 'og:type', content: 'website' }),
          meta({ property: 'og:url', content: address }),
          meta({ property: 'og:locale', content: language === 'tr' ? 'tr_TR' : 'en_US' }),
          meta({ property: 'og:image', content: `${ADDRESS}share.png` }),
        ],
      };
    },
    generateBundle() {
      const other = (name: Name) =>
        (['en', 'tr'] as const)
          .map((code) => `<xhtml:link rel="alternate" hreflang="${code}" href="${addressOf(name, code)}"/>`)
          .join('');
      const urls = NAMES.flatMap((name) =>
        (['en', 'tr'] as const).map((code) => `<url><loc>${addressOf(name, code)}</loc>${other(name)}</url>`),
      );
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
      });
    },
  };
}
