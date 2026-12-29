import { create } from 'zustand';
import type { GroupId } from '../library/pages';

export type Page = 'home' | 'projects' | 'tasks' | 'examples' | 'project';
export type Section = 'circuit' | 'code' | 'simulation';

/** Section of the library; `blocks` explains the code blocks and `words` is the glossary. */
export type LibraryGroup = GroupId | 'blocks' | 'words';

interface NavState {
  page: Page;
  section: Section;
  settingsOpen: boolean;
  /** Page of the library that lies over the app; empty for its list, null while it is closed. */
  library: string | null;
  /** Block that the page of a block group starts with. */
  libraryBlock: string | null;
  libraryGroup: LibraryGroup;
  libraryQuery: string;
  go: (page: Page) => void;
  openSection: (section: Section) => void;
  showSettings: (open: boolean) => void;
}

export const useNav = create<NavState>((set) => ({
  page: 'home',
  section: 'circuit',
  settingsOpen: false,
  library: null,
  libraryBlock: null,
  libraryGroup: 'start',
  libraryQuery: '',
  go: (page) => set({ page }),
  openSection: (section) => set({ section, page: 'project' }),
  showSettings: (settingsOpen) => set({ settingsOpen }),
}));

/** Opens the page of a part or subject, or the list. */
export const openLibrary = (page = '', block: string | null = null): void =>
  useNav.setState({ library: page, libraryBlock: block });
export const closeLibrary = (): void => useNav.setState({ library: null, libraryQuery: '' });
