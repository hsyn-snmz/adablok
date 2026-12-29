import { useMemo } from 'react';
import { useCircuitUi } from '../stores/circuit';
import { textScale } from './viewport';

/** Pixels at the left and right edge of the circuit that the panels lying on it take. */
export interface Edges {
  left: number;
  right: number;
}

const GAP = 12;
/** Widths at the normal text size, as in `circuit.css`; the C++ code does not grow. */
const PANEL = 14.4 * 16;
const PADDING = 24;
const CODE = 380 + PADDING;
/** The round button that opens a closed panel. */
const OPENER = 40 + 10;

export function edgesOf({ partsOpen, sideOpen, sideTab }: ReturnType<typeof useCircuitUi.getState>): Edges {
  const panel = PANEL * textScale() + PADDING;
  return {
    left: partsOpen ? 2 * GAP + panel : GAP + OPENER,
    right: sideOpen ? 2 * GAP + (sideTab === 'cpp' ? CODE : panel) : GAP + OPENER,
  };
}
export function useEdges(): Edges {
  const state = useCircuitUi();
  const { left, right } = edgesOf(state);
  return useMemo(() => ({ left, right }), [left, right]);
}
