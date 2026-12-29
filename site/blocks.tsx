import './app-window';
import '@fontsource-variable/lexend/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import '@renderer/styles/tokens.css';
import '@renderer/styles/ui.css';
import '@renderer/styles/code.css';
import '@renderer/styles/library.css';
import './site.css';
import './blocks.css';
import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useTranslation } from 'react-i18next';
import { lookOf } from '@blocks/palette';
import type { BlockDef, GroupId } from '@blocks/types';
import { codeOf } from '@blocks/workspace';
import { highlight } from '@renderer/code/highlight';
import { setUpBlocks } from '@renderer/code/setup';
import { Blocks, GroupIcon } from '@renderer/library/lesson-page';
import { lessonOf } from '@renderer/library/lessons';
import { SongNotes } from '@renderer/library/song-notes';
import { BLOCK_LIST } from './block-list';
import { Foot, Top } from './frame';
import { changeLanguage, firstLanguage } from './language';
import type { SiteLanguage } from './programs';
import { TEXTS, type Texts } from './texts';

type Place = { group: GroupId; block: string | undefined };
/** The address names a group and perhaps one of its blocks: `#pins/digital_write`. */
function placeOf(hash: string): Place {
  const [group, block] = hash.slice(1).split('/');
  const found = BLOCK_LIST.find((item) => item.group === group) ?? BLOCK_LIST[0]!;
  return { group: found.group, block };
}
const addressOf = (group: string, block: string) => `#${group}/${block}`;

function Card({ def, text }: { def: BlockDef; text: Texts['blocks'] }) {
  const { t, i18n } = useTranslation();
  const { id, group } = def;
  const lesson = useMemo(() => lessonOf(id, t), [id, t]);
  const lines = useMemo(() => codeOf({ ...lesson.circuit, blocks: lesson.blocks }).lines, [lesson]);
  const use = `library.lessons.use.${id}`;
  const care = `library.lessons.care.${id}`;
  return (
    <article className="lesson s-block" id={`${group}/${id}`} style={{ borderColor: lookOf(group).tile }}>
      <h3>
        <a href={addressOf(group, id)}>{t(`blocks.${id}.name`)}</a>
      </h3>
      <div className="s-slide">
        <Blocks lesson={lesson} alone />
      </div>
      <p>{t(`blocks.${id}.help`)}</p>
      {i18n.exists(use) && (
        <p>
          <strong>{t('library.lessons.use.title')}</strong> {t(use)}
        </p>
      )}
      <div className="lesson-example">
        <div className="s-slide">
          <Blocks lesson={lesson} />
        </div>
        <pre tabIndex={0} role="group" aria-label={text.code}>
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
    </article>
  );
}

function Found({ query, text, onPick }: { query: string; text: Texts['blocks']; onPick: () => void }) {
  const { t, i18n } = useTranslation();
  const small = (words: string) => words.toLocaleLowerCase(i18n.language);
  const words = small(query).split(/\s+/).filter(Boolean);
  const hits = BLOCK_LIST.flatMap(({ group, sections }) =>
    sections.flatMap(({ title, blocks }) =>
      blocks.map((def) => ({ def, group, name: t(`blocks.${def.id}.name`), title: title ? t(title) : '' })),
    ),
  )
    .map((item) => {
      const name = small(item.name);
      const all = `${name} ${small(`${item.title} ${t(`blocks.${item.def.id}.help`)} ${t(`blockGroups.${item.group}`)}`)}`;
      const rank = words.every((word) => name.includes(word)) ? 0 : words.every((word) => all.includes(word)) ? 1 : 2;
      return { ...item, rank };
    })
    .filter(({ rank }) => rank < 2)
    .sort((one, other) => one.rank - other.rank);
  return (
    <>
      <p role="status">{hits.length ? text.found.replace('{n}', String(hits.length)) : text.nothing}</p>
      <ul className="s-found">
        {hits.map(({ def, group, name }) => (
          <li key={def.id}>
            <a href={addressOf(group, def.id)} onClick={onPick}>
              <GroupIcon group={group} size={36} />
              <span>
                <strong>{name}</strong>
                <small>{t(`blocks.${def.id}.help`)}</small>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

function BlocksPage() {
  const { t, i18n } = useTranslation();
  const { blocks: text } = TEXTS[i18n.language as SiteLanguage];
  const [place, setPlace] = useState(() => placeOf(location.hash));
  const [query, setQuery] = useState('');
  const searching = query.trim() !== '';
  const { sections } = BLOCK_LIST.find(({ group }) => group === place.group)!;

  useEffect(() => {
    const change = () => setPlace(placeOf(location.hash));
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => void (document.title = `${text.title} – Adablok`), [text]);
  useEffect(() => {
    if (searching || !location.hash) return;
    const target = place.block && document.getElementById(`${place.group}/${place.block}`);
    (target || document.getElementById('blocks'))!.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, [place, searching]);

  return (
    <>
      <Top home="./" />
      <main className="s-all">
        <div className="s-head">
          <h1>{text.title}</h1>
          <p>{text.text}</p>
          <input
            type="search"
            value={query}
            placeholder={text.search}
            aria-label={text.search}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div id="blocks" className="s-columns">
          <nav aria-label={text.groups}>
            {BLOCK_LIST.map(({ group, count }) => {
              const open = group === place.group && !searching;
              return (
                <div key={group}>
                  <a href={`#${group}`} aria-current={open || undefined} onClick={() => setQuery('')}>
                    <GroupIcon group={group} size={30} />
                    {t(`blockGroups.${group}`)}
                    <small>{count}</small>
                  </a>
                  {open && (
                    <ul>
                      {sections.flatMap(({ blocks }) =>
                        blocks.map(({ id }) => (
                          <li key={id}>
                            <a href={addressOf(group, id)}>{t(`blocks.${id}.name`)}</a>
                          </li>
                        )),
                      )}
                    </ul>
                  )}
                </div>
              );
            })}
          </nav>
          <div className="s-lessons">
            {searching ? (
              <Found query={query} text={text} onPick={() => setQuery('')} />
            ) : (
              <>
                <h2>
                  <GroupIcon group={place.group} size={46} />
                  {t(`blockGroups.${place.group}`)}
                </h2>
                <p>{t(`library.lessons.groups.${place.group}`)}</p>
                {sections.map(({ title, blocks }) => (
                  <section key={title}>
                    {title && <h3 className="s-kind">{t(title)}</h3>}
                    {blocks.map((def) => (
                      <Card key={def.id} def={def} text={text} />
                    ))}
                  </section>
                ))}
              </>
            )}
          </div>
        </div>
      </main>
      <Foot />
    </>
  );
}

await changeLanguage(firstLanguage());
setUpBlocks();
createRoot(document.getElementById('root')!).render(<BlocksPage />);
