import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EXAMPLES, translated } from '../home/examples';
import { closeLibrary, openLibrary } from '../stores/nav';
import { startProject } from '../stores/project';
import { Button } from '../ui/controls';
import { ChevronIcon, PauseIcon, PlayIcon } from '../ui/icons';
import { ExampleProgram } from './example-program';
import { HolesView, STRIPS } from './holes-view';
import { SHOWN_PAGES, type PageDef } from './pages';
import { SceneView, useSceneTime } from './scene-view';
import { RulersView } from './rulers-view';
import { pageText, pieces } from './texts';

const writesToSerial = (example: string) =>
  JSON.stringify(EXAMPLES.find(({ id }) => id === example)!.project.blocks).includes('"serial_println"');

type Explain = (word: string, from: HTMLElement) => void;

function Rich({ text, onWord }: { text: string; onWord: Explain }) {
  return pieces(text).map((piece, index) =>
    typeof piece === 'string' ? (
      piece
    ) : (
      <button key={index} type="button" className="word" onClick={(event) => onWord(piece.word, event.currentTarget)}>
        {piece.text}
      </button>
    ),
  );
}

const HOLE_SECONDS = 6;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Show({ page, captions }: { page: PageDef; captions: string[] }) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !still());
  /** Holes that the reader has chosen on the breadboard. */
  const [picked, setPicked] = useState<string | null>(null);
  const count = captions.length;
  const scene = page.scenes === 'holes' ? null : page.scenes[index]!;
  const next = useCallback(() => setIndex((now) => (now + 1) % count), [count]);
  const time = useSceneTime(playing, index, scene?.time ?? HOLE_SECONDS, next);
  const rail = picked && /^(top|bottom)(.)$/.exec(picked);
  const caption = !picked
    ? captions[index]!
    : rail
      ? t('library.rail', { sign: rail[2] === '+' ? '+' : '−' })
      : t('library.row', { number: picked.replace(/\D/g, '') });
  return (
    <div className={playing ? 'card library-show' : 'card library-show paused'}>
      <div className="library-picture">
        {scene?.rulers ? (
          <RulersView rulers={scene.rulers} time={time} />
        ) : scene ? (
          <SceneView page={page} scene={scene} time={time} />
        ) : (
          <HolesView
            view={page.view}
            strip={picked ?? STRIPS[index]!}
            onPick={(strip) => {
              setPlaying(false);
              setPicked(strip);
            }}
          />
        )}
      </div>
      <div className="library-caption">
        <p>{caption}</p>
        <span className="scene-dots" role="group" aria-label={t('library.scenes')}>
          {captions.map((_, number) => (
            <button
              key={number}
              type="button"
              aria-label={t('library.scene', { number: number + 1 })}
              aria-pressed={!picked && number === index}
              onClick={() => {
                setPicked(null);
                setIndex(number);
              }}
            />
          ))}
        </span>
        <Button
          onClick={() => {
            setPicked(null);
            setPlaying(!playing);
          }}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
          {t(playing ? 'library.pause' : 'library.play')}
        </Button>
      </div>
    </div>
  );
}

function Questions({ title, items, onWord }: { title: string; items: [string, string][]; onWord: Explain }) {
  return (
    <section>
      <h2>{title}</h2>
      {items.map(([question, answer]) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>
            <Rich text={answer} onWord={onWord} />
          </p>
        </details>
      ))}
    </section>
  );
}

function WordCard({ word, from, onClose }: { word: string; from: HTMLElement; onClose: () => void }) {
  const { t } = useTranslation();
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!card.current?.contains(event.target as Node)) onClose();
    };
    const key = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('pointerdown', outside, true);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('keydown', key);
    };
  }, [onClose]);
  const box = from.getBoundingClientRect();
  const left = Math.max(12, Math.min(box.left, innerWidth - 332));
  // Near the bottom the card opens upwards.
  const place =
    box.bottom + 190 < innerHeight ? { left, top: box.bottom + 8 } : { left, bottom: innerHeight - box.top + 8 };
  return (
    <div ref={card} className="word-card" role="status" style={place}>
      <strong>{t(`library.words.${word}.name`)}</strong>
      <p>{t(`library.words.${word}.text`)}</p>
    </div>
  );
}

export function Article({ page }: { page: PageDef }) {
  const { t } = useTranslation();
  const text = pageText(t, page.id);
  const [word, setWord] = useState<{ word: string; from: HTMLElement } | null>(null);
  const explain: Explain = (id, from) => setWord({ word: id, from });
  const close = useCallback(() => setWord(null), []);
  const place = SHOWN_PAGES.indexOf(page);
  const next = place < 0 ? undefined : SHOWN_PAGES[place + 1];
  const { first, example, more } = page;
  const openExample = async (example: string) => {
    const { project } = EXAMPLES.find((item) => item.id === example)!;
    const opened = await startProject({ ...translated(project, t), name: t(`examples.items.${example}`) });
    if (opened) closeLibrary();
  };
  return (
    <main className="library-article">
      <Show page={page} captions={text.scenes} />
      <div className="library-text" onScroll={close}>
        <p className="intro">
          <Rich text={text.intro} onWord={explain} />
        </p>
        {text.pins && (
          <section>
            <h2>{t('library.pins')}</h2>
            <dl className="library-pins">
              {text.pins.map(([name, use]) => (
                <div key={name} className="card">
                  <dt>{name}</dt>
                  <dd>
                    <Rich text={use} onWord={explain} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        {text.steps && (
          <section>
            <h2>{t(page.calculation ? 'library.calculation' : 'library.steps')}</h2>
            <ol className="library-steps">
              {text.steps.map((step) => (
                <li key={step}>
                  <span>
                    <Rich text={step} onWord={explain} />
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}
        <section className="library-care">
          <h2>{t('library.care')}</h2>
          <p>
            <Rich text={text.care} onWord={explain} />
          </p>
        </section>
        {first && (
          <section className="library-more">
            <h2>{t('library.first')}</h2>
            <h3>{t(`examples.items.${first}`)}</h3>
            {writesToSerial(first) && <p>{t('library.firstSerial')}</p>}
            <ExampleProgram example={first} />
            <Button onClick={() => void openExample(first)}>{t('library.openExample')}</Button>
          </section>
        )}
        {example && (
          <section>
            <h2>{t('library.program')}</h2>
            <ExampleProgram example={example} />
          </section>
        )}
        {more && (
          <section className="library-more">
            <h2>{t(`examples.items.${more}`)}</h2>
            <ExampleProgram example={more} />
            <Button onClick={() => void openExample(more)}>{t('library.openExample')}</Button>
          </section>
        )}
        <Questions title={t('library.trouble')} items={text.trouble} onWord={explain} />
        <Questions title={t('library.deeper')} items={text.deeper} onWord={explain} />
        <section className="library-actions">
          {example && (
            <Button large tone="blue" onClick={() => void openExample(example)}>
              {t('library.openExample')}
            </Button>
          )}
          {next && (
            <Button large onClick={() => openLibrary(next.id)}>
              {t('library.next', { page: pageText(t, next.id).title })}
              <ChevronIcon />
            </Button>
          )}
        </section>
      </div>
      {word && <WordCard {...word} onClose={close} />}
    </main>
  );
}
