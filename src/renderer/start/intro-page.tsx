import { useEffect, useRef, useState, type CSSProperties, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { BlockFilm } from '@blocks/block-film';
import { PartDefs } from '@parts/common/defs';
import { circuitFacts } from '@shared/circuit/facts';
import { blockFontsReady } from '../code/fonts';
import { languages } from '../i18n';
import { useSettings } from '../stores/settings';
import { Button } from '../ui/controls';
import { CircuitIcon, CodeIcon, PlayIcon, StopIcon } from '../ui/icons';
import { CableArt } from './cable-art';
import { COMMAND, LESSON } from './lesson';

const SECTIONS = [
  { id: 'circuit', Icon: CircuitIcon },
  { id: 'code', Icon: CodeIcon },
  { id: 'simulation', Icon: PlayIcon },
] as const;
type Section = (typeof SECTIONS)[number]['id'];
/** Milliseconds: the cables are plugged in, the finished blocks stay in view, the hand presses "Start", the LED shines. */
const CIRCUIT_TIME = 3400;
const BLOCKS_TIME = 1400;
const PRESS_AT = 1300;
const SHINE_TIME = 700;

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const finish = (firstTask: boolean) => void window.api.app.finishIntro(firstTask);

function Hello({ onNext }: { onNext: () => void }) {
  const { t } = useTranslation();
  const { settings, update } = useSettings();
  return (
    <main className="intro-hello">
      <CableArt light />
      <div>
        <h1>{t('intro.hello')}</h1>
        <p>{t('intro.about')}</p>
        <label>
          {t('settings.language')}
          <select value={settings.language ?? 'en'} onChange={(event) => void update({ language: event.target.value })}>
            {languages.map(({ code, name }) => (
              <option key={code} value={code} lang={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <Button large tone="blue" autoFocus onClick={onNext}>
          {t('intro.begin')}
        </Button>
      </div>
    </main>
  );
}

function Hand({ ref, className = '' }: { ref?: Ref<SVGSVGElement>; className?: string }) {
  return (
    <svg ref={ref} className={`intro-hand ${className}`} width="54" height="62" viewBox="0 0 54 62" aria-hidden="true">
      <path
        d="M17 5a5 5 0 0 1 10 0v21l1-1a4.500 4.500 0 0 1 8 2l1-1a4.500 4.500 0 0 1 7 3l1 0a4.500 4.500 0 0 1 5 5v9c0 10-6 16-16 16h-4c-7 0-11-3-14-8L5 35a4.700 4.700 0 0 1 7-6l5 5z"
        fill="#fff"
        stroke="#1b2036"
        strokeWidth="2.500"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface FilmProps {
  /** Everything of this part has been shown. */
  onEnd: () => void;
}
/** Calls the newest `run` once after some time. */
function useAfter(time: number | null, run: () => void): void {
  const newest = useRef(run);
  useEffect(() => {
    newest.current = run;
  });
  useEffect(() => {
    if (time === null) return;
    const timer = setTimeout(() => newest.current(), time);
    return () => clearTimeout(timer);
  }, [time]);
}

function CircuitFilm({ onEnd }: FilmProps) {
  useAfter(CIRCUIT_TIME, onEnd);
  return <CableArt />;
}

function CodeFilm({ onEnd }: FilmProps) {
  const host = useRef<HTMLDivElement>(null);
  const hand = useRef<SVGSVGElement>(null);
  const [joined, setJoined] = useState(false);
  useEffect(() => {
    let film: BlockFilm | null = null;
    let gone = false;
    void blockFontsReady().then(() => {
      if (gone) return;
      film = new BlockFilm(host.current!, circuitFacts(LESSON), COMMAND);
      film.play(
        still(),
        ({ x, y }) => (hand.current!.style.translate = `${x}px ${y}px`),
        () => setJoined(true),
      );
    });
    return () => {
      gone = true;
      film?.dispose();
    };
  }, []);
  useAfter(joined ? BLOCKS_TIME : null, onEnd);
  return (
    <>
      <div ref={host} className={joined ? 'block-host joined' : 'block-host'} aria-hidden="true" />
      <Hand ref={hand} className={joined ? 'gone' : 'carrying'} />
    </>
  );
}

function SimulationFilm({ onEnd }: FilmProps) {
  const { t } = useTranslation();
  const [running, setRunning] = useState(false);
  useAfter(PRESS_AT, () => setRunning(true));
  useAfter(running ? SHINE_TIME : null, onEnd);
  return (
    <>
      <CableArt plugged light={running} />
      <span className="intro-start" aria-hidden="true">
        <span className={running ? 'button large red' : 'button large green'}>
          {running ? <StopIcon /> : <PlayIcon />}
          {t(running ? 'simulation.stop' : 'simulation.start')}
        </span>
        <Hand className="pressing" />
      </span>
    </>
  );
}
const FILMS = { circuit: CircuitFilm, code: CodeFilm, simulation: SimulationFilm };

const CONFETTI = ['#0b66e4', '#e8332a', '#f7b212', '#0f8a4c', '#c43b8e', '#ff9d2e'];
function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 42 }, (_, index) => (
        <i
          key={index}
          style={
            {
              left: `${(index * 61) % 100}%`,
              background: CONFETTI[index % CONFETTI.length],
              animationDelay: `${((index * 37) % 60) / 100}s`,
              '--turn': `${(index % 2 ? 1 : -1) * (300 + ((index * 53) % 400))}deg`,
              '--drift': `${((index * 29) % 120) - 60}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** The three sections as a short film. It goes on by itself. */
function Film({ section, onSection }: { section: Section; onSection: (section: Section) => void }) {
  const { t } = useTranslation();
  const [done, setDone] = useState(false);
  const index = SECTIONS.findIndex(({ id }) => id === section);
  const next = () => {
    const following = SECTIONS[index + 1];
    if (following) onSection(following.id);
    else setDone(true);
  };
  const Picture = FILMS[section];
  return (
    <main className="intro-film">
      <div className="sections">
        {SECTIONS.map(({ id, Icon }) => (
          <span key={id} className={id} aria-current={id === section ? 'step' : undefined}>
            <Icon />
            {t(`section.${id}`)}
          </span>
        ))}
      </div>
      <div key={section} className={`intro-picture ${section}`}>
        <Picture onEnd={next} />
      </div>
      <h1 aria-live="polite">{t(done ? 'intro.ready' : `intro.film.${section}`)}</h1>
      <div className="intro-actions">
        {done ? (
          <>
            <Button large onClick={() => finish(false)}>
              {t('intro.explore')}
            </Button>
            <Button large tone="blue" autoFocus onClick={() => finish(true)}>
              {t('intro.firstTask')}
            </Button>
          </>
        ) : (
          <Button large tone="blue" onClick={next}>
            {t('intro.next')}
          </Button>
        )}
      </div>
      {done && <Confetti />}
    </main>
  );
}

/** The window of the first start: hello, then a film that shows how the app works. Nothing has to be done. */
export function Intro() {
  const { t } = useTranslation();
  const [section, setSection] = useState<Section | null>(null);
  return (
    <div className="intro">
      <PartDefs />
      <header className="drag">
        <Button onClick={() => finish(false)}>{t('intro.skip')}</Button>
      </header>
      {section ? <Film section={section} onSection={setSection} /> : <Hello onNext={() => setSection('circuit')} />}
    </div>
  );
}
