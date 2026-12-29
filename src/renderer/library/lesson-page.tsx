import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { definition } from '@blocks/definitions';
import { environment, setEnvironment } from '@blocks/environment';
import { BLOCK_ICONS, lookOf } from '@blocks/palette';
import type { BlockDef, GroupId } from '@blocks/types';
import { BlockViewer } from '@blocks/viewer';
import { codeOf } from '@blocks/workspace';
import { waits } from '@parts/waiting';
import { circuitFacts } from '@shared/circuit/facts';
import { blockFontsReady } from '../code/fonts';
import { highlight } from '../code/highlight';
import { partPicture } from '../code/part-picture';
import { openLibrary, useNav } from '../stores/nav';
import { Button } from '../ui/controls';
import { BookIcon } from '../ui/icons';
import { LESSON_GROUPS, lessonBlocks, lessonOf, lessonPage, partLessons, type Lesson } from './lessons';
import { pageOfBlock } from './pages';
import { SongNotes } from './song-notes';
import { pageText } from './texts';

/** Opens the explanation of a block. */
export function openLesson(type: string): void {
  useNav.setState({ libraryGroup: 'blocks' });
  openLibrary(lessonPage(definition(type)!.group), type);
}

export function GroupIcon({ group, size }: { group: GroupId; size: number }) {
  const { icon, tile, mark } = lookOf(group);
  return (
    <svg className="lesson-icon" viewBox="-6 -6 36 36" width={size} height={size}>
      <rect x="-6" y="-6" width="36" height="36" rx="10" fill={tile} />
      <path d={BLOCK_ICONS[icon]} stroke={mark} />
    </svg>
  );
}

/** One card for each group of blocks. */
export function LessonCards() {
  const { t } = useTranslation();
  return (
    <div className="library-grid">
      {LESSON_GROUPS.map((group) => (
        <button key={group} type="button" className="card library-card" onClick={() => openLibrary(lessonPage(group))}>
          <span className="picture" style={{ background: `${lookOf(group).tile}1f` }}>
            <GroupIcon group={group} size={72} />
          </span>
          <strong>{t(`blockGroups.${group}`)}</strong>
          <small>{t(`library.lessons.groups.${group}`)}</small>
        </button>
      ))}
    </div>
  );
}

/** Blocks that a search has found. */
export function LessonLinks({ blocks }: { blocks: readonly string[] }) {
  const { t } = useTranslation();
  return (
    <section className="lesson-links">
      <h2>{t('library.groups.blocks.name')}</h2>
      {blocks.map((id) => (
        <button key={id} type="button" className="card" onClick={() => openLesson(id)}>
          <GroupIcon group={definition(id)!.group} size={34} />
          <span>
            <strong>{t(`blocks.${id}.name`)}</strong>
            <small>{t(`blocks.${id}.help`)}</small>
          </span>
        </button>
      ))}
    </section>
  );
}

/** Draws blocks once they come near the window; a page can hold more than thirty programs. */
export function Blocks({ lesson, alone = false, marked }: { lesson: Lesson; alone?: boolean; marked?: string }) {
  const { t } = useTranslation();
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<BlockViewer | null>(null);
  const follows = marked !== undefined;
  useEffect(() => {
    let viewer: BlockViewer | null = null;
    let gone = false;
    const box = host.current!;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        watcher.disconnect();
        void blockFontsReady().then(() => {
          if (gone) return;
          setEnvironment({
            partPicture: ({ id, type }) => {
              const part = lesson.circuit.parts.find((item) => item.id === id);
              return part ? partPicture(type, part.props) : null;
            },
          });
          const facts = circuitFacts(lesson.circuit);
          view.current = viewer = new BlockViewer(box, lesson.blocks, facts, true, alone ? lesson.alone : undefined);
          // Long blocks take the whole width, with the C++ below them.
          if (!alone && !follows && viewer.tooWide) box.parentElement!.classList.add('wide');
          box.style.height = `${viewer.fitWidth()}px`;
          // The website lets narrow windows push long blocks sideways.
          box.style.setProperty('--whole', `${viewer.wholeWidth}px`);
          if (!alone && lesson.id) viewer.mark(lesson.id, 'shown');
        });
      },
      { root: box.closest('.lesson-scroll'), rootMargin: '300px' },
    );
    watcher.observe(box);
    return () => {
      gone = true;
      watcher.disconnect();
      viewer?.dispose();
      view.current = null;
    };
  }, [lesson, alone, follows]);
  useEffect(() => {
    if (marked !== undefined) view.current?.mark(marked || null, 'shown');
  }, [marked]);
  return (
    <div
      ref={host}
      className={`block-host simulation-blocks lesson-blocks${alone ? ' alone' : ''}`}
      aria-label={t('code.area')}
    />
  );
}

function LessonCard({ def, part }: { def: BlockDef; part?: string }) {
  const { t, i18n } = useTranslation();
  const { id } = def;
  const lesson = useMemo(() => lessonOf(id, t), [id, t]);
  const lines = useMemo(() => codeOf({ ...lesson.circuit, blocks: lesson.blocks }).lines, [lesson]);
  const page = part ?? pageOfBlock(id);
  const care = `library.lessons.care.${id}`;
  return (
    <article className="card lesson" id={`lesson-${id}`}>
      <h3>{t(`blocks.${id}.name`)}</h3>
      <Blocks lesson={lesson} alone />
      <p>{t(`blocks.${id}.help`)}</p>
      {!part && (
        <p>
          <strong>{t('library.lessons.use.title')}</strong> {t(`library.lessons.use.${id}`)}
        </p>
      )}
      <div className="lesson-example">
        <Blocks lesson={lesson} />
        <pre>
          {lines.map((line, index) => (
            <div key={index} className={line.block === lesson.line ? 'shown' : undefined}>
              {highlight(line.text)}
            </div>
          ))}
        </pre>
      </div>
      {(id === 'song' || id === 'jingle') && <SongNotes type={id} />}
      {i18n.exists(care) && (
        <p className="lesson-care">
          <strong>{t('library.care')}:</strong> {t(care)}
        </p>
      )}
      {page && (
        <Button onClick={() => openLibrary(page)}>
          <BookIcon />
          {t('library.lessons.page', { page: pageText(t, page).title })}
        </Button>
      )}
    </article>
  );
}

/** All blocks of a group, the ones for beginners first. */
export function LessonPage({ group }: { group: GroupId }) {
  const { t } = useTranslation();
  const start = useNav((state) => state.libraryBlock);
  const [ready, setReady] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const sections = useMemo((): { title: string | null; part?: string; blocks: BlockDef[] }[] => {
    if (group === 'parts')
      return partLessons()
        .filter(([part, blocks]) => !waits(part) || blocks.some(({ id }) => id === start))
        .map(([part, blocks]) => ({ title: `parts.${part}.name`, part, blocks }));
    const { basic, more } = lessonBlocks(group);
    const both = basic.length > 0 && more.length > 0;
    return [
      { title: both ? 'library.lessons.basic' : null, blocks: basic },
      { title: both ? 'library.lessons.more' : null, blocks: more },
    ].filter(({ blocks }) => blocks.length > 0);
  }, [group, start]);

  // The open project keeps its own circuit and pictures in the blocks.
  useLayoutEffect(() => {
    const { facts, partPicture: pictures } = environment();
    setReady(true);
    return () => setEnvironment({ facts, partPicture: pictures });
  }, []);

  const jump = (id: string) => {
    const target = document.getElementById(`lesson-${id}`);
    target?.scrollIntoView({ block: 'start' });
  };
  useEffect(() => {
    if (ready && start) jump(start);
  }, [ready, start]);

  return (
    <main className="library-list lesson-page">
      <nav aria-label={t('library.lessons.list')}>
        {sections.map(({ title, blocks }) => (
          <div key={title}>
            {title && <h2>{t(title)}</h2>}
            {blocks.map(({ id }) => (
              <button key={id} type="button" onClick={() => jump(id)}>
                {t(`blocks.${id}.name`)}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div ref={scroll} className="library-scroll lesson-scroll">
        <p>{t(`library.lessons.groups.${group}`)}</p>
        {ready &&
          sections.map(({ title, part, blocks }) => (
            <section key={title}>
              {title && <h2>{t(title)}</h2>}
              {blocks.map((def) => (
                <LessonCard key={def.id} def={def} {...(part ? { part } : {})} />
              ))}
            </section>
          ))}
      </div>
    </main>
  );
}
