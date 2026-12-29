import { PartDefs } from '@parts/common/defs';
import { ExamplesPage } from '../home/examples-page';
import { HomePage } from '../home/home-page';
import { ProjectsPage } from '../home/projects-page';
import { Library } from '../library/library';
import { useNav } from '../stores/nav';
import { Toast } from '../ui/toast';
import { TasksPage } from '../tasks/tasks-page';
import { ProjectPage } from './project-page';
import { SettingsSheet } from './settings-sheet';

const PAGES = {
  home: HomePage,
  projects: ProjectsPage,
  tasks: TasksPage,
  examples: ExamplesPage,
  project: ProjectPage,
};

export function App() {
  const page = useNav((state) => state.page);
  const settingsOpen = useNav((state) => state.settingsOpen);
  const libraryOpen = useNav((state) => state.library !== null);
  const Page = PAGES[page];
  return (
    <>
      <PartDefs />
      <div className="app-page" inert={libraryOpen}>
        <Page />
      </div>
      {libraryOpen && <Library />}
      {settingsOpen && <SettingsSheet />}
      <Toast />
    </>
  );
}
