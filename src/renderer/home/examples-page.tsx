import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isBoard } from '@shared/circuit/board';
import type { Circuit } from '@shared/project-schema';
import { searchText } from '@shared/search-text';
import { PageHeader } from '../app/page-header';
import { partName } from '../circuit/names';
import { CircuitThumb } from '../circuit/circuit-picture';
import { startProject } from '../stores/project';
import { SearchBox, Segmented } from '../ui/controls';
import { EmptyNote } from '../ui/empty-note';
import { Featured, ofToday } from '../ui/featured';
import { EXAMPLE_GROUPS, SHOWN_EXAMPLES, translated, type ExampleGroup } from './examples';

const GROUPS = Object.keys(EXAMPLE_GROUPS) as ExampleGroup[];

export function ExamplesPage() {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const [wantedGroup, setWantedGroup] = useState<ExampleGroup | 'all'>('all');
  const wanted = searchText(query.trim(), i18n.language);
  const nameOf = (id: string) => t(`examples.items.${id}`);
  /** Names of the parts, without the ones that nearly every circuit has. */
  const partsOf = ({ parts }: Circuit) =>
    [...new Set(parts.map((part) => part.type))]
      .filter((type) => !isBoard(type) && type !== 'breadboard' && type !== 'resistor')
      .map((type) => partName(t, type))
      .join(', ');
  const shown = GROUPS.filter((group) => wantedGroup === 'all' || wantedGroup === group).flatMap((group) => {
    const ids: readonly string[] = EXAMPLE_GROUPS[group];
    const items = SHOWN_EXAMPLES.filter(
      ({ id, project }) =>
        ids.includes(id) && searchText(`${nameOf(id)} ${partsOf(project)}`, i18n.language).includes(wanted),
    );
    return items.length > 0 ? [{ group, items }] : [];
  });
  const open = ({ id, project }: (typeof SHOWN_EXAMPLES)[number]) =>
    void startProject({ ...translated(project, t), name: nameOf(id) });
  const today = ofToday(SHOWN_EXAMPLES)!;
  return (
    <div className="page">
      <PageHeader title={t('examples.title')}>
        <SearchBox
          label={t('examples.search')}
          value={query}
          onChange={(text) => {
            setQuery(text);
            // A search looks through all examples.
            setWantedGroup('all');
          }}
        />
      </PageHeader>
      <div className="example-filters">
        <Segmented
          label={t('examples.groupsLabel')}
          value={wantedGroup}
          choices={[
            { value: 'all', label: t('blockView.all') },
            ...GROUPS.map((group) => ({ value: group, label: t(`examples.groups.${group}`) })),
          ]}
          onChange={setWantedGroup}
        />
      </div>
      <main className="examples-body">
        {wantedGroup === 'all' && !wanted && (
          <Featured
            kicker={t('examples.featured')}
            title={nameOf(today.id)}
            text={partsOf(today.project)}
            action={t('examples.open')}
            picture={<CircuitThumb circuit={today.project} />}
            onOpen={() => open(today)}
          />
        )}
        {shown.map(({ group, items }) => (
          <section key={group} aria-label={t(`examples.groups.${group}`)}>
            {wantedGroup === 'all' && <h2>{t(`examples.groups.${group}`)}</h2>}
            <div className="project-grid">
              {items.map(({ id, project }) => (
                <div key={id} className="card project-card example">
                  {/* A copy is opened, so the example itself never changes. */}
                  <button type="button" className="open" onClick={() => open({ id, project })}>
                    <CircuitThumb circuit={project} />
                    <div>
                      <span className="item-name ellipsis">{nameOf(id)}</span>
                      <span className="item-date ellipsis">{partsOf(project)}</span>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))}
        {shown.length === 0 && <EmptyNote text={t('examples.none')} onClear={() => setQuery('')} />}
      </main>
    </div>
  );
}
