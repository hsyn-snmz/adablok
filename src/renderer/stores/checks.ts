import { create } from 'zustand';
import { codeOf } from '@blocks/workspace';
import { checkProject, type Issue } from '@shared/checks';
import type { Project } from '@shared/project-schema';
import { useProject } from './project';

const DELAY = 450;

/** Mistakes found in the open project. */
export const useChecks = create<{ issues: Issue[] }>(() => ({ issues: [] }));

export function issuesOf(project: Project): Issue[] {
  return checkProject(project, project.blocks ? codeOf(project) : null);
}

/** Checks the project shortly after a change, so messages do not flicker while someone works. */
export function watchProject(): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  useProject.subscribe(({ project }, { project: before }) => {
    if (project?.parts === before?.parts && project?.wires === before?.wires && project?.blocks === before?.blocks)
      return;
    clearTimeout(timer);
    const run = () => useChecks.setState({ issues: project ? issuesOf(project) : [] });
    if (project?.id !== before?.id) run();
    else timer = setTimeout(run, DELAY);
  });
}
