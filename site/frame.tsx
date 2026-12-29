import { useTranslation } from 'react-i18next';
import { DEVELOPER } from '@shared/app-identity';
import logo from '@renderer/assets/logo.svg';
import { addressIn, keepLanguage } from './language';
import type { SiteLanguage } from './programs';
import { TEXTS } from './texts';

export const REPOSITORY = 'https://github.com/hsyn-snmz/adablok';
export const DOWNLOAD = `${REPOSITORY}/releases/latest`;
export const BLOCKS_PAGE = './blocks.html';

/** The bar at the top of both pages. `home` is the way to the start page, empty on that page itself. */
export function Top({ home }: { home: '' | './' }) {
  const { i18n } = useTranslation();
  const text = TEXTS[i18n.language as SiteLanguage].nav;
  const other = i18n.language === 'tr' ? 'en' : 'tr';
  return (
    <header className="s-top">
      <a className="s-brand" href={home || '#top'}>
        <img src={logo} alt="" width="38" height="38" />
        Adablok
      </a>
      <nav>
        <a className="s-wide" href={`${home}#parts`}>
          {text.parts}
        </a>
        <a href={BLOCKS_PAGE} aria-current={home ? 'page' : undefined}>
          {text.blocks}
        </a>
        <a href={`${home}#lab`}>{text.lab}</a>
        <a className="s-wide" href={`${home}#download`}>
          {text.download}
        </a>
        <a className="s-wide" href={REPOSITORY}>
          GitHub
        </a>
        <a
          className="s-language"
          lang={other}
          hrefLang={other}
          href={addressIn(other)}
          onClick={(event) => {
            keepLanguage(other);
            // The reader stays at the same block.
            event.currentTarget.href = addressIn(other) + location.hash;
          }}
        >
          {text.other}
        </a>
      </nav>
    </header>
  );
}

export function Foot() {
  const { i18n } = useTranslation();
  const { download, foot } = TEXTS[i18n.language as SiteLanguage];
  return (
    <footer className="s-foot">
      <p>
        {download.bug} <a href={`${REPOSITORY}/issues`}>GitHub Issues</a> ·{' '}
        <a href={`mailto:${DEVELOPER.mail}`}>{DEVELOPER.mail}</a>
      </p>
      <p>
        {foot.by} {DEVELOPER.name}. {foot.licence}{' '}
        <a href={i18n.language === 'tr' ? '../licences.txt' : './licences.txt'}>{foot.licences}</a>
      </p>
    </footer>
  );
}
