import type { Workspace } from 'blockly/core';
import { PARTS } from '@parts/registry';
import type { PartGroup } from '@parts/types';
import { waits } from '@parts/waiting';
import { onlyMeasures } from '@shared/circuit/board';
import { searchText } from '@shared/search-text';
import { allDeclarations, functionState } from './declarations';
import { DEFINITIONS, layoutOf, PART_BLOCKS } from './definitions';
import { environment } from './environment';
import { suggestName } from './names';
import { GROUPS } from './palette';
import { shadowState } from './register';
import type { BlockDef, GroupId, MenuEntry } from './types';

export type View = 'basic' | 'all';
type Item = Record<string, unknown> & { kind: string };

/** Groups that have something to show. */
export function groupsFor(view: View, parts: ReadonlySet<string>): GroupId[] {
  return (Object.keys(GROUPS) as GroupId[]).filter((group) => {
    if (group === 'parts') return shownParts(view, parts).length > 0;
    return view === 'all' || GROUPS[group].basic;
  });
}

/** What the panel shows: a group, with one kind of parts in the group of the parts, or what a search finds. */
export interface MenuChoice {
  group: GroupId;
  partMenu?: PartMenu;
  search?: string;
}
/** The parts of the circuit, or a group of the parts panel. */
export type PartMenu = 'circuit' | PartGroup;
const PART_GROUPS: PartGroup[] = ['basic', 'display', 'sound', 'analog', 'sensor', 'motion'];
/** More would only make the search slow; a longer word finds fewer. */
const MOST_FOUND = 30;

/** Parts with blocks, in the order of the parts panel. Basic only knows the ones in the circuit. */
const shownParts = (view: View, parts: ReadonlySet<string>): string[] =>
  PART_GROUPS.flatMap((group) => [...PARTS.values()].filter((part) => part.group === group))
    .map((part) => part.id)
    .filter((part) => PART_BLOCKS.has(part) && (parts.has(part) || (view === 'all' && !waits(part))));

/** The kinds of parts to choose from. With only the parts of the circuit there is nothing to choose. */
export function partMenus(view: View, parts: ReadonlySet<string>): PartMenu[] {
  if (view === 'basic') return [];
  const shown = shownParts(view, parts);
  const groups = PART_GROUPS.filter((group) => shown.some((part) => PARTS.get(part)!.group === group));
  return shown.some((part) => parts.has(part)) ? ['circuit', ...groups] : groups;
}

const label = (text: string, look = 'menu-caption'): Item => ({ kind: 'label', text, 'web-class': look });
const gap = (size: number): Item => ({ kind: 'sep', gap: size });
export const NEW_VARIABLE = 'newVariable';
export const NEW_FUNCTION = 'newFunction';
const button = (key: string): Item => ({
  kind: 'button',
  text: environment().t(`code.${key}`),
  callbackKey: key,
  'web-class': 'menu-button',
});

/** The words on a block, without its fields. */
const textsOf = (def: BlockDef, form: MenuEntry): string[] =>
  layoutOf(def, { ...def.defaultState, ...form.state }).map(({ key }) =>
    environment()
      .t(`blocks.${def.id}.${key}`)
      .replace(/\[\w+\]/g, ' '),
  );

/** The blocks of the panel. */
export function menuFor(
  { group, partMenu, search = '' }: MenuChoice,
  view: View,
  workspace: Workspace,
  parts: ReadonlySet<string>,
): Item[] {
  const { t } = environment();
  const names = allDeclarations(workspace);
  const taken = names.map((item) => item.name);
  const items: Item[] = [];
  const title = (text: string) => items.push(label(text, 'menu-title'), gap(18));

  const entry = (def: BlockDef, form: MenuEntry): Item[] => {
    const fields: Record<string, string | number> = { ...form.fields };
    for (const [name, arg] of Object.entries(def.args ?? {})) {
      if (arg.kind === 'newName') fields[name] = suggestName(arg.default, taken);
      if (arg.kind === 'useName') {
        const kind = arg.of === 'text' ? 'variable' : arg.of;
        const first = names.find((item) => item.kind === kind && (arg.of !== 'text' || item.type === 'String'));
        if (first) fields[name] = first.name;
      }
    }
    const inputs: Record<string, unknown> = {};
    for (const [name, arg] of Object.entries(def.args ?? {})) {
      const leg = arg.kind === 'value' ? (form.legs?.[name] ?? arg.leg) : undefined;
      const pin = leg && environment().facts?.pinOf(leg);
      const fits =
        arg.kind === 'value' &&
        (arg.shadow?.extraState?.['use'] === 'analog' || !onlyMeasures(environment().facts?.board, pin || ''));
      if (arg.kind === 'value' && arg.shadow && pin && fits)
        inputs[name] = { shadow: shadowState({ ...arg.shadow, fields: { PIN: pin } }) };
    }
    return [
      label(t(`blocks.${def.id}.${form.caption ?? 'name'}`)),
      gap(8),
      { kind: 'block', type: def.id, fields, inputs, ...(form.state ? { extraState: form.state } : {}) },
      gap(22),
    ];
  };

  const inMenu = (def: BlockDef) => def.menu !== false && !(def.group === 'functions' && def.shape === 'function');

  const words = searchText(search, environment().language).split(/\s+/).filter(Boolean);
  if (words.length > 0) {
    let found = 0;
    const find = (heading: string, defs: readonly BlockDef[]) => {
      const matches = defs.filter(inMenu).flatMap((def) =>
        (def.menu || [{}])
          .filter((form) => {
            const texts = [heading, t(`blocks.${def.id}.${form.caption ?? 'name'}`), ...textsOf(def, form)].join(' ');
            const text = searchText(texts, environment().language);
            return words.every((word) => text.includes(word));
          })
          .map((form) => ({ def, form })),
      );
      if (matches.length === 0 || found >= MOST_FOUND) return;
      title(heading);
      for (const { def, form } of matches.slice(0, MOST_FOUND - found)) items.push(...entry(def, form));
      found += matches.length;
    };
    for (const part of shownParts('all', parts)) find(t(`parts.${part}.name`), PART_BLOCKS.get(part)!);
    for (const id of Object.keys(GROUPS) as GroupId[])
      if (id !== 'parts')
        find(
          t(`blockGroups.${id}`),
          DEFINITIONS.filter((def) => def.group === id),
        );
    if (found === 0) items.push(label(t('code.noBlocks')));
    return items;
  }

  if (group === 'parts') {
    const menus = partMenus(view, parts);
    const open = partMenu && menus.includes(partMenu) ? partMenu : menus[0];
    for (const part of shownParts(view, parts)) {
      if (open && (open === 'circuit' ? !parts.has(part) : PARTS.get(part)!.group !== open)) continue;
      title(t(`parts.${part}.name`));
      for (const def of PART_BLOCKS.get(part)!.filter(inMenu))
        for (const form of def.menu || [{}]) items.push(...entry(def, form));
    }
    return items;
  }

  title(t(`blockGroups.${group}`));
  if (group === 'variables') {
    items.push(button(NEW_VARIABLE), gap(20));
    const readable = names.filter((item) => item.kind === 'variable' || item.kind === 'define');
    for (const name of new Set(readable.map((item) => item.name)))
      items.push({ kind: 'block', type: 'var_get', fields: { NAME: name } }, gap(12));
    if (readable.length > 0) items.push(gap(20));
    // In the Basic view the blocks come after the first variable.
    else if (view === 'basic') return items;
  }
  if (group === 'functions') {
    items.push(button(NEW_FUNCTION), gap(20));
    for (const { name, block } of names.filter((item) => item.kind === 'function')) {
      const state = functionState(block);
      const type = state.returns === 'void' ? 'call' : 'call_value';
      items.push({ kind: 'block', type, fields: { NAME: name }, extraState: { ...state } }, gap(16));
    }
  }

  for (const def of DEFINITIONS.filter((def) => def.group === group && inMenu(def))) {
    for (const form of def.menu || [{}]) {
      if (view === 'all' || (form.basic ?? def.basic)) items.push(...entry(def, form));
    }
  }
  return items;
}
