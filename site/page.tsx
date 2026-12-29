import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PartDefs } from '@parts/common/defs';
import { BLOCKS_PAGE, DOWNLOAD, Foot, Top } from './frame';
import { Flow } from './flow';
import { Hero } from './hero';
import type { SiteLanguage } from './programs';
import { TEXTS } from './texts';
import { Wall } from './wall';

const Lab = lazy(() => import('./lab'));
const GroupTiles = lazy(() => import('./group-tiles'));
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
  return (
    <>
      <PartDefs />
      <Top home="" />
      <main id="top">
        <Hero text={text.hero} />
        <Flow text={text.flow} language={language} />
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
        <section id="blocks" className="s-library">
          <div className="s-head">
            <h2>{text.blocks.title}</h2>
            <p>{text.blocks.text}</p>
            <a className="s-button" href={BLOCKS_PAGE}>
              {text.blocks.open}
            </a>
          </div>
          <Near className="s-groups-place">
            <Suspense fallback={null}>
              <GroupTiles text={text.blocks} />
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
      <Foot />
    </>
  );
}
