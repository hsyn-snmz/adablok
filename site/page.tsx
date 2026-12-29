import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PartDefs } from '@parts/common/defs';
import { DEVELOPER } from '@shared/app-identity';
import logo from '@renderer/assets/logo.svg';
import { Hero } from './hero';
import { changeLanguage } from './language';
import type { SiteLanguage } from './programs';
import { TEXTS } from './texts';
import { Wall } from './wall';

export const REPOSITORY = 'https://github.com/hsyn-snmz/adablok';
export const DOWNLOAD = `${REPOSITORY}/releases/latest`;

const Lab = lazy(() => import('./lab'));
const Tongues = lazy(() => import('./tongues'));

/** Loads something large only when the reader comes near it. */
function Near({ children, className }: { children: ReactNode; className: string }) {
  const place = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => entry!.isIntersecting && setNear(true), {
      rootMargin: '500px',
    });
    watcher.observe(place.current!);
    return () => watcher.disconnect();
  }, []);
  return (
    <div ref={place} className={className}>
      {near && children}
    </div>
  );
}

export function Page() {
  const { i18n } = useTranslation();
  const language = i18n.language as SiteLanguage;
  const text = TEXTS[language];
  const other = language === 'tr' ? 'en' : 'tr';
  return (
    <>
      <PartDefs />
      <header className="s-top">
        <a className="s-brand" href="#top">
          <img src={logo} alt="" width="38" height="38" />
          Adablok
        </a>
        <nav>
          <a href="#parts">{text.nav.parts}</a>
          <a href="#lab">{text.nav.lab}</a>
          <a href="#download">{text.nav.download}</a>
          <a className="s-wide" href={REPOSITORY}>
            GitHub
          </a>
          <button type="button" lang={other} onClick={() => void changeLanguage(other)}>
            {text.nav.other}
          </button>
        </nav>
      </header>
      <main id="top">
        <Hero text={text.hero} />
        <Wall text={text.parts} />
        <section id="lab" className="s-lab">
          <div className="s-head">
            <h2>{text.lab.title}</h2>
            <p>{text.lab.text}</p>
          </div>
          <Near className="s-lab-place">
            <Suspense fallback={<p className="s-wait">{text.lab.opening}</p>}>
              <Lab text={text.lab} language={language} />
            </Suspense>
          </Near>
        </section>
        <section className="s-tongues">
          <div className="s-head">
            <h2>{text.languages.title}</h2>
            <p>{text.languages.text}</p>
          </div>
          <Near className="s-tongues-place">
            <Suspense fallback={null}>
              <Tongues />
            </Suspense>
          </Near>
        </section>
        <section id="download" className="s-download">
          <div className="s-head">
            <h2>{text.download.title}</h2>
            <p>{text.download.text}</p>
            <a className="s-button" href={DOWNLOAD}>
              {text.hero.download}
            </a>
          </div>
          <ol>
            {text.download.steps.map(([name, step]) => (
              <li key={name}>
                <h3>{name}</h3>
                <p>{step}</p>
              </li>
            ))}
          </ol>
          <p className="s-state">{text.download.state}</p>
        </section>
      </main>
      <footer className="s-foot">
        <p>
          {text.download.bug} <a href={`${REPOSITORY}/issues`}>GitHub Issues</a> ·{' '}
          <a href={`mailto:${DEVELOPER.mail}`}>{DEVELOPER.mail}</a>
        </p>
        <p>
          {text.foot.by} {DEVELOPER.name}. {text.foot.licence} <a href="./licences.txt">{text.foot.licences}</a>
        </p>
      </footer>
    </>
  );
}
