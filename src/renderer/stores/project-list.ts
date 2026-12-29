import { useEffect } from 'react';
import { create } from 'zustand';
import type { ProjectSummary } from '@shared/project-schema';

export const useProjectList = create<{ projects: ProjectSummary[] | null; reload: () => Promise<void> }>((set) => ({
  projects: null,
  reload: async () => set({ projects: await window.api.projects.list() }),
}));

/** The saved projects, newest first; read again each time a page shows them. */
export function useProjects(): ProjectSummary[] | null {
  const { projects, reload } = useProjectList();
  useEffect(() => void reload(), [reload]);
  return projects;
}

/** Today, Yesterday or a date in the language of the interface. */
export function dayName(time: number, language: string, now = new Date()): string {
  const day = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((day(now) - day(new Date(time))) / 86400000);
  if (days <= 1) {
    const text = new Intl.RelativeTimeFormat(language, { numeric: 'auto' }).format(-Math.max(0, days), 'day');
    return text.charAt(0).toLocaleUpperCase(language) + text.slice(1);
  }
  const sameYear = new Date(time).getFullYear() === now.getFullYear();
  return new Intl.DateTimeFormat(language, {
    day: 'numeric',
    month: 'long',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(time);
}
