import { useTranslation } from 'react-i18next';
import logo from '../assets/logo.svg';
import { TASK_DEFS as TASKS } from '@shared/tasks';
import { useTaskProgress } from '../stores/task';
import { WindowButtons } from '../app/window-buttons';
import { CircuitThumb } from '../circuit/circuit-picture';
import { openLibrary, useNav } from '../stores/nav';
import { openProject, openProjectFile, startProject } from '../stores/project';
import { dayName, useProjects } from '../stores/project-list';
import { Button, IconButton, StepLine } from '../ui/controls';
import { FolderIcon, PlusIcon, SettingsIcon } from '../ui/icons';
import { ExamplesDoorArt, FirstProjectDoorArt, LibraryDoorArt, NewProjectDoorArt, TasksDoorArt } from './door-art';

export const Logo = () => <img src={logo} width="42" height="42" alt="" />;

export function HomePage() {
  const { t, i18n } = useTranslation();
  const { go, showSettings } = useNav();
  const recent = useProjects()?.slice(0, 4) ?? [];
  const { doneCount } = useTaskProgress();
  return (
    <div className="page">
      <header className="page-header drag">
        <span className="brand">
          <Logo />
          {t('app.name')}
        </span>
        <span className="space" />
        <Button onClick={() => void openProjectFile()}>
          <FolderIcon />
          {t('project.openFile')}
        </Button>
        <IconButton label={t('settings.title')} onClick={() => showSettings(true)}>
          <SettingsIcon />
        </IconButton>
        <WindowButtons />
      </header>
      <main className="home">
        <h1>{t('home.title')}</h1>
        <div className={recent.length > 0 ? 'home-grid' : 'home-grid first-time'}>
          <button type="button" className="door new" onClick={() => void startProject()}>
            <strong>{t('home.new')}</strong>
            <span>{t('home.newText')}</span>
            <i className="plus">
              <PlusIcon size={30} />
            </i>
            {recent.length > 0 ? <NewProjectDoorArt /> : <FirstProjectDoorArt />}
          </button>
          {recent.length > 0 && (
            <section className="recent-panel">
              <div className="recent-title">
                <h2>{t('home.recent')}</h2>
                <Button onClick={() => go('projects')}>{t('home.showAll')}</Button>
              </div>
              {/* The newest project is the large one. */}
              <div className="recent">
                {recent.map((project, index) => (
                  <button key={project.id} type="button" className="card" onClick={() => void openProject(project.id)}>
                    <CircuitThumb circuit={project} />
                    <div>
                      {index === 0 && <span className="continue">{t('home.continue')}</span>}
                      <span className="item-name ellipsis">{project.name}</span>
                      <span className="item-date">{dayName(project.modified, i18n.language)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
          <div className="doors">
            <button type="button" className="door tasks" onClick={() => go('tasks')}>
              <strong>{t('tasks.title')}</strong>
              <span>{t(`tasks.done.${doneCount}`)}</span>
              <StepLine done={doneCount} total={TASKS.length} />
              <TasksDoorArt />
            </button>
            <button type="button" className="door examples" onClick={() => go('examples')}>
              <strong>{t('examples.title')}</strong>
              <span>{t('home.examplesText')}</span>
              <ExamplesDoorArt />
            </button>
            <button type="button" className="door library-door" onClick={() => openLibrary()}>
              <strong>{t('library.title')}</strong>
              <span>{t('library.door')}</span>
              <LibraryDoorArt />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
