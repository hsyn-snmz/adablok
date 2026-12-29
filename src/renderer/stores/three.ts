import { create } from 'zustand';
import { useProject } from './project';

interface ThreeState {
  /** The circuit and the simulation show the circuit in 3D. */
  on: boolean;
  /** Makes a PNG file of what the 3D view shows; null while there is none. */
  picture: (() => Promise<Uint8Array>) | null;
  /** The user has turned the view once and needs no hint any more. */
  turned: boolean;
}
export const useThree = create<ThreeState>(() => ({ on: false, picture: null, turned: false }));

// Every project opens with its drawing.
useProject.subscribe((state, before) => {
  if (state.project?.id !== before.project?.id) useThree.setState({ on: false });
});
