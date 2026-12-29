import { defaultProps } from '@parts/registry';
import { PROJECT_VERSION, type PartInstance, type Project } from '../project-schema';

export const newId = () => globalThis.crypto.randomUUID();

export function newPart(type: string, x: number, y: number, id: string = newId()): PartInstance {
  return { id, type, x, y, rotation: 0, props: defaultProps(type) };
}

/** Places beside or on a breadboard. Pins 8 to 13 of the Uno stand exactly below the holes, those of the Mega too; the Nano is plugged in. */
export const BOARD_PLACES: Record<string, { x: number; y: number }> = {
  uno: { x: 7, y: 479 },
  nano: { x: 35, y: 272 },
  mega: { x: 7, y: 479 },
};

/** A new project starts with a board and a breadboard. */
export function newProject(name: string, board = 'uno'): Project {
  const { x, y } = BOARD_PLACES[board]!;
  return {
    version: PROJECT_VERSION,
    id: newId(),
    name,
    parts: [newPart('breadboard', 0, 0, 'breadboard1'), newPart(board, x, y, `${board}1`)],
    wires: [],
    blocks: null,
    lastSection: 'circuit',
  };
}
