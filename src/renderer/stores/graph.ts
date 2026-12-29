import { create } from 'zustand';
import { GraphLog, type Series } from '@shared/graph';

/** Lines of the two sources. They change too often for a store; the panel looks at them itself. */
export const graphs = { simulation: new GraphLog(), board: new GraphLog() };
export type GraphSource = keyof typeof graphs;

interface GraphState {
  view: 'text' | 'graph';
  /** The picture that stays while the graph is paused. */
  held: { now: number; series: Series[] } | null;
  /** Lines the user has switched on or off. */
  chosen: Record<string, boolean>;
}
export const useGraph = create<GraphState>(() => ({ view: 'text', held: null, chosen: {} }));

export const clearGraph = (source: GraphSource): void => {
  graphs[source].clear();
  useGraph.setState({ held: null });
};

/** The value of a variable as a number; null for texts and lists. */
export function numberOf(value: string): number | null {
  if (value === 'true' || value === 'false') return value === 'true' ? 1 : 0;
  return /^-?\d/.test(value) && Number.isFinite(Number(value)) ? Number(value) : null;
}
