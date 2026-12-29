import * as Blockly from 'blockly/core';
import { circuitFacts, type CircuitFacts } from '@shared/circuit/facts';
import type { Project } from '@shared/project-schema';
import { PlaceChecker } from './checker';
import { AUTO, generate, type GeneratedCode } from './generator/program';
import { refreshOutput, registerBlocks } from './register';

export const SECTIONS = ['globals', 'setup', 'loop'] as const;
export type SavedBlocks = Record<string, unknown>;

/** Reads saved blocks. Every program has its three sections, even when the file does not. */
export function loadBlocks(workspace: Blockly.Workspace, saved: SavedBlocks | null): void {
  if (saved) Blockly.serialization.workspaces.load(saved, workspace);
  SECTIONS.forEach((type, index) => {
    const [first, ...copies] = workspace.getTopBlocks(false).filter((block) => block.type === type);
    for (const copy of copies) copy.dispose(false);
    if (first) return;
    Blockly.serialization.blocks.append({ type, id: type, x: 20, y: 20 + index * 140 }, workspace);
  });
  for (const block of workspace.getAllBlocks(false)) refreshOutput(block);
}

type SavedBlock = { data?: string; next?: { block?: SavedBlock }; inputs?: Record<string, { block?: SavedBlock }> };

/** Blocks for the project file. Lines the app writes itself are not saved. */
export function saveBlocks(workspace: Blockly.Workspace): SavedBlocks {
  const saved = Blockly.serialization.workspaces.save(workspace) as { blocks?: { blocks: SavedBlock[] } };
  const skip = (block: SavedBlock | undefined): SavedBlock | undefined => {
    while (block?.data === AUTO) block = block.next?.block;
    if (!block) return undefined;
    const rest = skip(block.next?.block);
    if (rest) block.next = { block: rest };
    else delete block.next;
    return block;
  };
  for (const top of saved.blocks?.blocks ?? []) {
    const opening = top.inputs?.['DO'];
    const first = skip(opening?.block);
    if (opening && first) opening.block = first;
    else if (opening && !first) delete top.inputs!['DO'];
  }
  return saved;
}

let checkerReady = false;
export function prepareBlocks(): void {
  registerBlocks();
  if (checkerReady) return;
  checkerReady = true;
  Blockly.registry.register(Blockly.registry.Type.CONNECTION_CHECKER, 'smart', PlaceChecker);
}

/** A workspace without a window, for the simulation, the checks and the tests. */
export function hiddenWorkspace(saved: SavedBlocks | null): Blockly.Workspace {
  prepareBlocks();
  const workspace = new Blockly.Workspace(new Blockly.Options({ plugins: { connectionChecker: 'smart' } }));
  Blockly.Events.disable();
  try {
    loadBlocks(workspace, saved);
  } finally {
    Blockly.Events.enable();
  }
  return workspace;
}

/** The sketch of a project. */
export function codeOf(project: Pick<Project, 'parts' | 'wires' | 'blocks'>, facts?: CircuitFacts): GeneratedCode {
  const workspace = hiddenWorkspace(project.blocks);
  try {
    return generate(workspace, facts ?? circuitFacts(project));
  } finally {
    workspace.dispose();
  }
}
