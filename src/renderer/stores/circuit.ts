import { create } from 'zustand';
import type { PartGroup } from '@parts/types';
import type { PartInstance } from '@shared/project-schema';

export type Selection = { kind: 'part' | 'wire'; id: string } | null;

interface CircuitUi {
  selection: Selection;
  /** Board pin whose whole path glows. */
  shownPin: string | null;
  /** Parts and wires pointed out by a message or a hint. */
  pointed: ReadonlySet<string>;
  /** The list of parts on the left of the circuit. */
  partsOpen: boolean;
  /** The panel on the right of the circuit and the code. */
  sideOpen: boolean;
  /** What that panel shows in the circuit; the code remembers its own in the settings. */
  sideTab: 'pins' | 'cpp';
  /** Group shown in the list of parts. */
  partGroup: PartGroup;
  /** Part that is being dragged out of the list; the canvas shows it. */
  incoming: { type: string; x: number; y: number } | null;
  clipboard: PartInstance | null;
  select: (selection: Selection) => void;
  showPin: (pin: string | null) => void;
  point: (ids: string[]) => void;
}

export const useCircuitUi = create<CircuitUi>((set) => ({
  selection: null,
  shownPin: null,
  pointed: new Set(),
  partsOpen: true,
  sideOpen: true,
  sideTab: 'pins',
  partGroup: 'basic',
  incoming: null,
  clipboard: null,
  select: (selection) => set({ selection, shownPin: null, pointed: new Set() }),
  showPin: (shownPin) => set({ shownPin, selection: null, pointed: new Set() }),
  point: (ids) => set({ pointed: new Set(ids), selection: null, shownPin: null }),
}));
