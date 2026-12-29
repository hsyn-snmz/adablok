import type { Block } from 'blockly/core';
import { allDeclarations, BUILT_IN_TYPES, namesFor, type DeclaredKind } from '../declarations';
import { environment } from '../environment';
import { PickField, type ChoiceGroup } from './base';

type NameOf = 'variable' | 'text' | 'array' | 'table' | 'function';
const KINDS: Record<NameOf, DeclaredKind[]> = {
  variable: ['variable', 'define'],
  text: ['variable'],
  array: ['array'],
  table: ['table'],
  function: ['function'],
};

/** Names a field offers. Constants can be read but not changed. */
export function offeredNames(block: Block, of: NameOf): string[] {
  const kinds = of === 'variable' && block.type !== 'var_get' ? (['variable'] as DeclaredKind[]) : KINDS[of];
  return namesFor(block, kinds, of === 'text')
    .filter((item) => of !== 'function' || !item.block.getInput('PARAM0'))
    .map((item) => item.name);
}

/** Name of a variable, list or function that another block creates. */
export class NameField extends PickField {
  constructor(readonly of: NameOf) {
    super('');
  }
  protected override shown(): string {
    return this.getValue() ?? '';
  }
  protected override hint(): string {
    return environment().t('code.chooseName');
  }
  protected override paint(): number {
    // A variable is a coloured block of its own, so only its name is written.
    if (this.getSourceBlock()?.type !== 'var_get' || !this.getValue()) return super.paint();
    return this.write(this.getValue()!, 0, this.look.text);
  }
  protected override groups(): ChoiceGroup[] {
    const names = offeredNames(this.getSourceBlock()!, this.of);
    if (names.length > 0) return [{ choices: names.map((name) => ({ value: name, label: name })) }];
    return [{ note: environment().t(this.of === 'function' ? 'code.noFunctions' : 'code.noNames'), choices: [] }];
  }
}

/** C++ type, including the ones the program defines itself. */
export class TypeField extends PickField {
  constructor(value: string) {
    super(value);
  }
  protected override shown(): string {
    return this.getValue() ?? '';
  }
  protected override groups(): ChoiceGroup[] {
    const own = allDeclarations(this.getSourceBlock()!.workspace)
      .filter((item) => item.kind === 'type')
      .map((item) => item.name);
    return [{ choices: [...BUILT_IN_TYPES, ...own].map((type) => ({ value: type, label: type })) }];
  }
}
