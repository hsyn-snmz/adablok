import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { partDef } from '@parts/registry';
import { waits } from '@parts/waiting';
import { searchText } from '@shared/search-text';
import { WindowButtons } from '../app/window-buttons';
import { PartPicture } from '../circuit/parts-panel';
import { EmptyNote } from '../ui/empty-note';
import { Featured, ofToday } from '../ui/featured';
import { closeLibrary, openLibrary, useNav, type LibraryGroup } from '../stores/nav';
import { CARD_PICTURES } from './card-pictures';
import { GroupIcon } from './group-icon';
import { Button, IconButton, SearchBox } from '../ui/controls';
import { BackIcon, HomeIcon } from '../ui/icons';
import { goHome } from '../stores/project';
import { stopSimulation, useSimulation } from '../stores/simulation';
import { Article } from './article';
import { GROUP_COLORS, pageOf, SHOWN_PAGES, WORDS, type GroupId, type PageDef } from './pages';
import { LessonCards, LessonLinks, LessonPage } from './lesson-page';
import { DEFINITIONS } from '@blocks/definitions';
import { INNER_BLOCKS, lessonGroup, partLessons } from './lessons';
import { allWords, pageText } from './texts';

const GROUPS = Object.keys(GROUP_COLORS) as GroupId[];

function Picture({ page, size }: { page: PageDef; size: number }) {
  const Own = CARD_PICTURES[page.id];
  return Own ? <Own /> : <PartPicture part={partDef(page.picture!)} size={size} />;
}

/** Another page of the group every day. */
function Today({ group }: { group: GroupId }) {
  const { t } = useTranslation();
  const page = ofToday(SHOWN_PAGES.filter((item) => item.group === group))!;
  const { title, short } = pageText(t, page.id);
  return (
    <Featured
      kicker={t('library.featured')}
      title={title}
      text={short}
      action={t('library.readNow')}
      picture={<Picture page={page} size={210} />}
      onOpen={() => openLibrary(page.id)}
    />
  );
}

function Cards({ pages }: { pages: readonly PageDef[] }) {
  const { t } = useTranslation();
  return (
    <div className="library-grid">
      {pages.map((page) => {
        const { title, short } = pageText(t, page.id);
        return (
          <button key={page.id} type="button" className="card library-card" onClick={() => openLibrary(page.id)}>
            <span className="picture" style={{ background: `${GROUP_COLORS[page.group]}1f` }}>
              <Picture page={page} size={150} />
            </span>
            <strong>{title}</strong>
            <small>{short}</small>
          </button>
        );
      })}
    </div>
  );
}

function Words({ words }: { words: readonly string[] }) {
  const { t, i18n } = useTranslation();
  const entries = words
    .map((id) => ({ id, name: t(`library.words.${id}.name`), text: t(`library.words.${id}.text`) }))
    .sort((a, b) => a.name.localeCompare(b.name, i18n.language, { numeric: true }));
  return (
    <dl className="library-words">
      {entries.map(({ id, name, text }) => (
        <div key={id} className="card">
          <dt>{name}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Pages and words that contain the text; titles come first. */
function useFound(query: string) {
  const { t, i18n } = useTranslation();
  return useMemo(() => {
    const low = (text: string) => searchText(text, i18n.language);
    const wanted = low(query.trim());
    if (!wanted) return null;
    const pages = SHOWN_PAGES.map((page) => {
      const text = pageText(t, page.id);
      const inTitle = low(text.title).includes(wanted);
      const near = low(`${text.short} ${text.find}`).includes(wanted);
      return { page, rank: inTitle ? 0 : near ? 1 : low(allWords(text)).includes(wanted) ? 2 : 3 };
    })
      .filter(({ rank }) => rank < 3)
      .sort((a, b) => a.rank - b.rank);
    const words = WORDS.filter((id) => low(t(`library.words.${id}.name`)).includes(wanted));
    const hidden = new Set(partLessons().flatMap(([part, blocks]) => (waits(part) ? blocks : [])));
    const named = DEFINITIONS.filter((def) => !INNER_BLOCKS.has(def.id) && !hidden.has(def))
      .map(({ id }) => {
        const inName = low(t(`blocks.${id}.name`)).includes(wanted);
        return { id, rank: inName ? 0 : low(t(`blocks.${id}.help`)).includes(wanted) ? 1 : 2 };
      })
      .filter(({ rank }) => rank < 2)
      .sort((a, b) => a.rank - b.rank);
    return {
      titles: pages.filter(({ rank }) => rank === 0).map(({ page }) => page),
      others: pages.filter(({ rank }) => rank > 0).map(({ page }) => page),
      words,
      // Without a name that fits, the explanations are searched too.
      blocks: named.filter(({ rank }) => rank === named[0]?.rank).map(({ id }) => id),
    };
  }, [query, t, i18n.language]);
}

function List({ group, query }: { group: LibraryGroup; query: string }) {
  const { t } = useTranslation();
  const found = useFound(query);
  const show = (next: LibraryGroup) => useNav.setState({ libraryGroup: next, libraryQuery: '' });
  return (
    <main className="library-list">
      <nav aria-label={t('library.sections')}>
        {[...GROUPS, 'blocks' as const, 'words' as const].map((id) => (
          <button key={id} type="button" aria-pressed={!found && group === id} onClick={() => show(id)}>
            <i
              style={{ background: id === 'words' ? '#434a63' : id === 'blocks' ? '#5b4bd1' : GROUP_COLORS[id] }}
              aria-hidden="true"
            >
              <GroupIcon group={id} />
            </i>
            {t(`library.groups.${id}.name`)}
          </button>
        ))}
      </nav>
      <div className="library-scroll" key={found ? 'found' : group}>
        {found ? (
          <>
            {found.titles.length + found.others.length + found.words.length + found.blocks.length > 0 ? (
              <h2>{t('library.found')}</h2>
            ) : (
              <EmptyNote text={t('library.nothing')} onClear={() => useNav.setState({ libraryQuery: '' })} />
            )}
            {found.words.length > 0 && <Words words={found.words} />}
            <Cards pages={found.titles} />
            {found.blocks.length > 0 && <LessonLinks blocks={found.blocks} />}
            <Cards pages={found.others} />
          </>
        ) : (
          <>
            <h2>{t(`library.groups.${group}.name`)}</h2>
            <p>{t(`library.groups.${group}.text`)}</p>
            {group === 'words' ? (
              <Words words={WORDS} />
            ) : group === 'blocks' ? (
              <LessonCards />
            ) : (
              <>
                <Today group={group} />
                <Cards pages={SHOWN_PAGES.filter((page) => page.group === group)} />
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}

/** Lies over the page it was opened from, which stays as it is until the reader comes back. */
export function Library() {
  const { t } = useTranslation();
  const { page: below, library, libraryGroup, libraryQuery } = useNav();
  const page = library ? pageOf(library) : undefined;
  const lessons = library ? lessonGroup(library) : undefined;
  const inProject = below === 'project';
  // Nobody sees the circuit now, and a buzzer would go on sounding.
  useEffect(() => {
    if (useSimulation.getState().state === 'running') stopSimulation();
  }, []);
  return (
    <div className="page library">
      <header className="page-header drag">
        {page || lessons ? (
          <Button onClick={() => openLibrary()}>
            <BackIcon />
            {t('library.title')}
          </Button>
        ) : (
          <IconButton
            label={t('nav.home')}
            onClick={() => {
              if (inProject) void goHome();
              closeLibrary();
            }}
          >
            <HomeIcon />
          </IconButton>
        )}
        <h1>{page ? pageText(t, page.id).title : lessons ? t(`blockGroups.${lessons}`) : t('library.title')}</h1>
        <span className="space" />
        {!page && !lessons && (
          <SearchBox
            label={t('library.search')}
            value={libraryQuery}
            onChange={(query) => useNav.setState({ libraryQuery: query })}
          />
        )}
        {inProject && (
          <Button tone="green" onClick={closeLibrary}>
            {t('library.back')}
          </Button>
        )}
        <WindowButtons />
      </header>
      {page ? (
        <Article key={page.id} page={page} />
      ) : lessons ? (
        <LessonPage key={lessons} group={lessons} />
      ) : (
        <List group={libraryGroup} query={libraryQuery} />
      )}
    </div>
  );
}
