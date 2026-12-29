import * as Blockly from 'blockly/core';
import { functionState, setNameFields } from './declarations';
import { argOf, definition, DEFINITIONS, layoutOf } from './definitions';
import { environment } from './environment';
import { NameField, TypeField } from './fields/names';
import { PinField } from './fields/pin';
import { DotsField } from './fields/dots';
import { IconField, LabelField, NoteField, OptionField, PillField, SwitchField } from './fields/simple';
import { CodeField, NewNameField, NumberField, TextField } from './fields/typed';
import { GROUPS } from './palette';
import { ACCEPTS, type ArgDef, type BlockDef, type BlockState, type ShadowSpec } from './types';

export type AppBlock = Blockly.Block & { state: BlockState };

function fieldFor(def: BlockDef, name: string, arg: ArgDef): Blockly.Field | null {
  switch (arg.kind) {
    case 'option':
      return new OptionField(arg.options, arg.key);
    case 'number':
      return new NumberField(arg.default);
    case 'text':
      return new TextField(arg.word ? environment().t(arg.word) : arg.default);
    case 'char':
      return new TextField(arg.default, 2);
    case 'code':
      return def.group === 'cpp' ? new CodeField(arg.default) : new TextField(arg.default);
    case 'switch':
      return new SwitchField();
    case 'pin':
      return new PinField();
    case 'note':
      return new NoteField();
    case 'dots':
      return new DotsField();
    case 'newName':
      return new NewNameField(arg.default);
    case 'useName':
      return new NameField(arg.of);
    case 'type':
      return new TypeField(arg.default);
    case 'label':
      return new PillField(name);
    default:
      return null;
  }
}

/** Texts such as `[PIN] is pressed?` name the fields in the order of each language. */
export const splitText = (text: string): string[] =>
  text
    .split(/(\[[A-Z]+#?\])/)
    .map((piece) => piece.trim())
    .filter((piece) => piece !== '');

function build(block: AppBlock, def: BlockDef): void {
  const { t } = environment();
  const isValue = def.shape === 'value';
  let waiting: { field: Blockly.Field; name?: string }[] = isValue
    ? []
    : [{ field: new IconField(def.icon ?? GROUPS[def.group].icon, def.group) }];
  const flush = (input: Blockly.Input) => {
    for (const { field, name } of waiting) input.appendField(field, name);
    waiting = [];
  };

  for (const { key, index } of layoutOf(def, block.state)) {
    if (key === 'case' && index === 0) flush(block.appendEndRowInput());
    const param = index === undefined ? undefined : functionState(block).params?.[index];
    const text = t(`blocks.${def.id}.${key}`, param ? { name: param.name } : {});
    for (const piece of splitText(text)) {
      const token = /^\[([A-Z]+)(#?)\]$/.exec(piece);
      if (!token) {
        waiting.push({ field: new LabelField(piece) });
        continue;
      }
      const name = token[2] ? `${token[1]}${index ?? 0}` : token[1]!;
      const arg = argOf(def, name);
      if (!arg) throw new Error(`${def.id}: ${name} is not defined`);
      if (arg.kind === 'body') {
        if (waiting.length > 0) flush(block.appendDummyInput());
        block.appendStatementInput(name);
      } else if (arg.kind === 'value') {
        const input = block.appendValueInput(name).setCheck(ACCEPTS[arg.accepts]);
        flush(input);
        if (arg.shadow) input.connection!.setShadowState(shadowState(arg.shadow));
      } else {
        const field = fieldFor(def, param ? `${param.type} ${param.name}` : '', arg)!;
        waiting.push({ field, ...(param ? {} : { name }) });
      }
    }
  }
  if (waiting.length > 0) flush(block.appendDummyInput());
}

/** Example words of the blocks are written in the language of the user. */
export function shadowState({ type, fields, extraState }: ShadowSpec): Blockly.serialization.blocks.State {
  const words = type === 'text' && fields?.['TEXT'] === 'merhaba' ? { TEXT: environment().t('code.hello') } : fields;
  return { type, ...(words ? { fields: words } : {}), ...(extraState ? { extraState } : {}) };
}

/** Builds the shape again after its state changed and puts the inner blocks back. */
export function reshape(block: AppBlock, state: BlockState): void {
  const def = definition(block.type)!;
  const fields = new Map<string, unknown>();
  const inner = new Map<string, Blockly.Block>();
  const shadows = new Map<string, Blockly.serialization.blocks.State>();
  for (const input of [...block.inputList]) {
    for (const field of input.fieldRow) if (field.name) fields.set(field.name, field.getValue());
    const target = input.connection?.targetBlock();
    const shadow = input.connection?.getShadowState(true);
    if (shadow) shadows.set(input.name, shadow);
    if (target && !target.isShadow()) {
      inner.set(input.name, target);
      const own = target.outputConnection ?? target.previousConnection;
      own?.disconnect();
    }
    block.removeInput(input.name, true);
  }
  // Inputs without a name are not found by name.
  while (block.inputList.length > 0) {
    block.inputList.pop()!.dispose();
  }
  block.state = state;
  build(block, def);
  for (const [name, value] of fields) if (block.getField(name)) block.setFieldValue(value, name);
  for (const [name, shadow] of shadows) block.getInput(name)?.connection?.setShadowState(shadow);
  for (const [name, target] of inner) {
    const place = block.getInput(name)?.connection;
    if (place) place.connect((target.outputConnection ?? target.previousConnection)!);
  }
}

/** Changes the shape as a step that can be undone. */
export function changeState(block: AppBlock, state: BlockState): void {
  const before = JSON.stringify(block.state);
  const after = JSON.stringify(state);
  if (before === after) return;
  reshape(block, state);
  Blockly.Events.fire(new (Blockly.Events.get(Blockly.Events.BLOCK_CHANGE))(block, 'mutation', null, before, after));
}

/** Kind of value a block gives now; it can depend on a variable. */
export function refreshOutput(block: Blockly.Block): void {
  const def = definition(block.type);
  if (!block.outputConnection || typeof def?.gives !== 'function') return;
  const kind = def.gives(block);
  const now = block.outputConnection.getCheck()?.[0] ?? null;
  if (kind !== now) block.setOutput(true, kind);
}

let registered = false;
export function registerBlocks(): void {
  if (registered) return;
  registered = true;
  for (const def of DEFINITIONS) {
    Blockly.Blocks[def.id] = {
      init(this: AppBlock) {
        this.state = structuredClone(def.defaultState ?? {});
        this.setInputsInline(true);
        build(this, def);
        if (this.type !== 'pin') this.setStyle(def.group);
        else this.setStyle('pins');
        if (def.shape === 'value') this.setOutput(true, typeof def.gives === 'function' ? null : (def.gives ?? null));
        else if (def.shape !== 'section' && def.shape !== 'function') {
          this.setPreviousStatement(true);
          this.setNextStatement(!def.last);
        }
        if (def.shape === 'section') this.setDeletable(false);
      },
      saveExtraState(this: AppBlock) {
        return Object.keys(this.state).length > 0 ? this.state : null;
      },
      loadExtraState(this: AppBlock, state: BlockState) {
        if (def.layout) reshape(this, { ...structuredClone(def.defaultState ?? {}), ...state });
        else this.state = { ...state };
      },
    };
  }
  setNameFields((block) =>
    block.inputList.flatMap((input) =>
      input.fieldRow.flatMap((field) => {
        if (!field.name) return [];
        if (field instanceof NameField) return [{ name: field.name, of: field.of }];
        if (field instanceof TypeField) return [{ name: field.name, of: 'type' }];
        const isCall = field instanceof PillField && block.type !== 'function';
        return isCall ? [{ name: field.name, of: 'function' }] : [];
      }),
    ),
  );
}
