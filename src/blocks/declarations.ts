import type { Block, Workspace } from 'blockly/core';
import type { ValueKind } from './types';

export interface Parameter {
  type: string;
  name: string;
}
export interface FunctionState {
  returns: string;
  params: Parameter[];
}

export type DeclaredKind = 'variable' | 'array' | 'table' | 'define' | 'type' | 'function';
export interface Declaration {
  name: string;
  type: string;
  kind: DeclaredKind;
  block: Block;
}

export const BUILT_IN_TYPES = [
  'bool',
  'byte',
  'char',
  'int',
  'unsigned int',
  'long',
  'unsigned long',
  'float',
  'double',
  'String',
];
export const isStringType = (type: string | undefined): boolean => type === 'String';

/** What a value of a C++ type is for the connections; null when anything goes. */
export function kindOfType(type: string | undefined): ValueKind | null {
  if (type === undefined || type === 'void') return null;
  if (type === 'bool') return 'Boolean';
  if (type === 'char') return 'Char';
  if (type === 'String') return 'Text';
  return BUILT_IN_TYPES.includes(type) ? 'Number' : null;
}

export const functionState = (block: Block): FunctionState =>
  (block as Block & { state?: FunctionState }).state ?? { returns: 'void', params: [] };

const text = (block: Block, field: string) => String(block.getFieldValue(field) ?? '');

function definedType(value: string): string {
  if (/^".*"$/.test(value)) return 'String';
  if (/^'.*'$/.test(value)) return 'char';
  if (/^(true|false)$/.test(value)) return 'bool';
  return /^\d*\.\d+$/.test(value) ? 'float' : 'int';
}

/** Names that one block creates. */
export function declarationsOf(block: Block): Declaration[] {
  const make = (kind: DeclaredKind, type: string, name = text(block, 'NAME')): Declaration[] => [
    { name, type, kind, block },
  ];
  switch (block.type) {
    case 'var_create':
      return make('variable', text(block, 'TYPE'));
    case 'count':
      return make('variable', 'int');
    case 'array_create':
    case 'array_empty':
      return make('array', text(block, 'TYPE'));
    case 'table_create':
      return make('table', text(block, 'TYPE'));
    case 'define':
      return make('define', definedType(text(block, 'VALUE').trim()));
    case 'enum': {
      const name = text(block, 'NAME');
      const members = text(block, 'ITEMS')
        .split(',')
        .map((item) => item.split('=')[0]!.trim())
        .filter((item) => item !== '');
      return [...make('type', name), ...members.flatMap((item) => make('define', name, item))];
    }
    case 'struct':
      return make('type', text(block, 'NAME'));
    case 'function':
      return [
        ...make('function', functionState(block).returns),
        ...functionState(block).params.flatMap((param) => make('variable', param.type, param.name)),
      ];
    default:
      return [];
  }
}

/** Block around this one, or the block before it in the same opening. */
const above = (block: Block): Block | null => block.getParent();

/** Whether `inner` sits inside one of the openings of `outer`, not merely below it. */
function isInside(inner: Block, outer: Block): boolean {
  for (let step: Block = inner, up = above(step); up; step = up, up = above(step)) {
    if (up === outer) return outer.getNextBlock() !== step;
  }
  return false;
}

const isGlobal = (block: Block): boolean => block.getRootBlock().type === 'globals';

/** Names visible at a block, the nearest first, as C++ sees them. */
export function visibleNames(at: Block): Declaration[] {
  const found: Declaration[] = [];
  for (let step = at, up = above(step); up; step = up, up = above(step)) {
    if (up.type === 'function' || up.type === 'count') {
      if (up.getNextBlock() !== step) found.push(...declarationsOf(up).filter((item) => item.kind !== 'function'));
    } else if (up.type !== 'struct') found.push(...declarationsOf(up));
  }
  for (const top of at.workspace.getTopBlocks(true)) {
    if (top.type === 'function') found.push(...declarationsOf(top).filter((item) => item.kind === 'function'));
    if (top.type === 'globals') {
      for (let block = top.getInputTargetBlock('DO'); block; block = block.getNextBlock())
        found.push(...declarationsOf(block));
    }
  }
  return found;
}

export const declaredType = (at: Block, name: string): string | undefined => {
  const seen = visibleNames(at).find((item) => item.name === name);
  if (seen) return seen.type;
  // Blocks in the menu or lying loose do not sit below their variable.
  return allDeclarations(at.workspace).find((item) => item.name === name)?.type;
};

export function allDeclarations(workspace: Workspace): Declaration[] {
  const source = workspace.isFlyout ? (workspace.getRootWorkspace() ?? workspace) : workspace;
  return source.getAllBlocks(true).flatMap(declarationsOf);
}

/** Names a field can offer at a block. Loose blocks and blocks in the menu see everything. */
export function namesFor(at: Block, kinds: DeclaredKind[], onlyText = false): Declaration[] {
  const root = at.getRootBlock();
  const placed = ['setup', 'loop', 'globals', 'function'].includes(root.type);
  const list = placed && !at.workspace.isFlyout ? visibleNames(at) : allDeclarations(at.workspace);
  const names = new Set<string>();
  return list.filter((item) => {
    if (!kinds.includes(item.kind) || (onlyText && item.type !== 'String') || names.has(item.name)) return false;
    if (item.name === '') return false;
    names.add(item.name);
    return true;
  });
}

/** Blocks with a field that refers to the name this declaration creates. */
export function usesOf(declaration: Declaration, oldName = declaration.name): { block: Block; field: string }[] {
  const { block: owner, kind } = declaration;
  const wide = kind === 'function' || kind === 'type' || isGlobal(owner);
  const uses: { block: Block; field: string }[] = [];
  for (const block of owner.workspace.getAllBlocks(false)) {
    if (block === owner) continue;
    for (const { name, of } of nameFields(block)) {
      if (block.getFieldValue(name) !== oldName) continue;
      if ((of === 'function') !== (kind === 'function') || (of === 'type') !== (kind === 'type')) continue;
      const nearest = visibleNames(block).find((item) => item.name === oldName && item.block !== owner);
      const reaches = wide
        ? !nearest || isGlobal(nearest.block)
        : owner.type === 'var_create' || owner.type.startsWith('array') || owner.type === 'table_create'
          ? visibleNames(block).some((item) => item.block === owner)
          : isInside(block, owner);
      if (reaches) uses.push({ block, field: name });
    }
  }
  return uses;
}

type NameUse = { name: string; of: string };
let readNameFields: (block: Block) => NameUse[] = () => [];
/** The definitions tell which fields hold names; set once when the blocks are registered. */
export const setNameFields = (read: (block: Block) => NameUse[]): void => {
  readNameFields = read;
};
const nameFields = (block: Block): NameUse[] => readNameFields(block);
