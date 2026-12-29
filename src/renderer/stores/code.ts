import { create } from 'zustand';
import type { BlockEditor } from '@blocks/editor';
import type { GeneratedCode } from '@blocks/generator/program';
import type { PartMenu } from '@blocks/menu';
import type { GroupId } from '@blocks/types';

interface CodeUi {
  /** The open block area; null in the other sections. */
  editor: BlockEditor | null;
  code: GeneratedCode | null;
  group: GroupId | null;
  /** The kind of parts whose blocks are shown. */
  partMenu: PartMenu;
  /** Words in the search for blocks. */
  search: string;
  selected: string | null;
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  /** Block to show as soon as the code section is open, for example from a message. */
  wanted: string | null;
}

export const useCode = create<CodeUi>(() => ({
  editor: null,
  code: null,
  group: 'pins',
  partMenu: 'circuit',
  search: '',
  selected: null,
  canUndo: false,
  canRedo: false,
  zoom: 1,
  wanted: null,
}));
