import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ProjectSummary } from '@shared/project-schema';
import { searchText } from '@shared/search-text';
import { PageHeader } from '../app/page-header';
import { CircuitThumb } from '../circuit/circuit-picture';
import { openProject, openProjectFile, showProblem, startProject } from '../stores/project';
import { dayName, useProjectList, useProjects } from '../stores/project-list';
import { showMessage } from '../stores/message';
import { Button, IconButton, SearchBox } from '../ui/controls';
import { CopyIcon, FolderIcon, MoreIcon, PencilIcon, PlusIcon, SaveIcon, TrashIcon } from '../ui/icons';
import { EmptyNote } from '../ui/empty-note';
import { Menu } from '../ui/menu';
import { NameSheet } from '../ui/name-sheet';

export function ProjectsPage() {
  const { t, i18n } = useTranslation();
  const projects = useProjects() ?? [];
  const reload = useProjectList((state) => state.reload);
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState<{ project: ProjectSummary; x: number; y: number } | null>(null);
  const [renaming, setRenaming] = useState<ProjectSummary | null>(null);
  const wanted = searchText(query.trim(), i18n.language);
  const shown = projects.filter((project) => searchText(project.name, i18n.language).includes(wanted));

  const act = (run: () => Promise<unknown>) => () =>
    void run()
      .catch(() => showProblem('disk'))
      .then(reload);
  return (
    <div className="page">
      <PageHeader title={t('projects.title')}>
        <SearchBox label={t('projects.search')} value={query} onChange={setQuery} />
        <Button onClick={() => void openProjectFile()}>
          <FolderIcon />
          {t('project.openFile')}
        </Button>
      </PageHeader>
      <main className="page-body project-grid">
        {wanted === '' && (
          <div className="card project-card new">
            <button type="button" className="open" onClick={() => void startProject()}>
              <span className="plus">
                <PlusIcon size={32} />
              </span>
              {t('home.new')}
            </button>
          </div>
        )}
        {shown.map((project) => (
          <div key={project.id} className="card project-card">
            <button type="button" className="open" onClick={() => void openProject(project.id)}>
              <CircuitThumb circuit={project} />
              <div>
                <span className="item-name ellipsis">{project.name}</span>
                <span className="item-date">{dayName(project.modified, i18n.language)}</span>
              </div>
            </button>
            <IconButton
              kind="plain"
              label={t('projects.menu', { name: project.name })}
              onClick={(event) => {
                const box = event.currentTarget.getBoundingClientRect();
                setMenu({ project, x: box.right - 200, y: box.bottom + 4 });
              }}
            >
              <MoreIcon />
            </IconButton>
          </div>
        ))}
        {wanted !== '' && shown.length === 0 && <EmptyNote text={t('projects.none')} onClear={() => setQuery('')} />}
      </main>
      {menu && (
        <Menu
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          items={[
            {
              id: 'open',
              label: t('project.open'),
              icon: <FolderIcon />,
              run: () => void openProject(menu.project.id),
            },
            { id: 'rename', label: t('project.rename'), icon: <PencilIcon />, run: () => setRenaming(menu.project) },
            {
              id: 'copy',
              label: t('project.duplicate'),
              icon: <CopyIcon />,
              run: act(() => window.api.projects.duplicate(menu.project.id)),
            },
            {
              id: 'save',
              label: t('project.saveFile'),
              icon: <SaveIcon />,
              run: act(() => window.api.projects.saveFile(menu.project.id)),
            },
            {
              id: 'delete',
              label: t('common.delete'),
              icon: <TrashIcon />,
              run: act(async () => {
                await window.api.projects.remove(menu.project.id);
                showMessage(t('projects.removed', { name: menu.project.name }));
              }),
            },
          ]}
        />
      )}
      {renaming && (
        <NameSheet
          title={t('project.rename')}
          name={renaming.name}
          action={t('common.ok')}
          onName={(name) => {
            if (name !== renaming.name) act(() => window.api.projects.rename(renaming.id, name))();
          }}
          onClose={() => setRenaming(null)}
        />
      )}
    </div>
  );
}
