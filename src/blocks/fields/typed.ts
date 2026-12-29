import * as Blockly from 'blockly/core';
import { allDeclarations } from '../declarations';
import { environment } from '../environment';
import { INK } from '../palette';
import { checkName, suggestName } from '../names';
import { CODE_FONT, FIELD_HEIGHT, make, OwnField, showWindow, textWidth } from './base';

const { Svg } = Blockly.utils;

/** Decimal sign of the language, for example a comma in Turkish. */
const decimalSign = () => (0.5).toLocaleString(environment().language).charAt(1);

/** Rounds the white box of Blockly's own text fields. */
const shape = (box: SVGRectElement | null, height: number) => {
  box?.setAttribute('rx', String(height / 2));
  box?.setAttribute('ry', String(height / 2));
};

export class NumberField extends Blockly.FieldNumber {
  constructor(value: number) {
    super(value);
  }
  protected override render_(): void {
    super.render_();
    shape(this.borderRect_, FIELD_HEIGHT);
  }
  protected override getText_(): string | null {
    return super.getText_() ?? String(this.getValue()).replace('.', decimalSign());
  }
  protected override getEditorText_(value: unknown): string {
    return String(value).replace('.', decimalSign());
  }
  protected override doClassValidation_(value?: unknown): number | null {
    const text = String(value ?? '')
      .trim()
      .replace(decimalSign(), '.')
      .replace(/^[−–]/, '-');
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(text)) return null;
    const number = Number(text);
    // More does not fit into the largest whole number of the Uno.
    return Number.isFinite(number) && Math.abs(number) <= 4294967295 ? number : null;
  }
}

export class TextField extends Blockly.FieldTextInput {
  constructor(
    value: string,
    private readonly length = 200,
  ) {
    super(value);
  }
  protected override render_(): void {
    super.render_();
    shape(this.borderRect_, FIELD_HEIGHT);
  }
  protected override doClassValidation_(value?: unknown): string | null {
    const text = super.doClassValidation_(value);
    return text === null || text.length > (this.length ?? 200) ? null : text;
  }
}

/** Name that the block creates. A name C++ does not allow turns into a similar one. */
export class NewNameField extends Blockly.FieldTextInput {
  constructor(value: string) {
    super(value);
  }
  protected override render_(): void {
    super.render_();
    shape(this.borderRect_, FIELD_HEIGHT);
  }
  private taken(): string[] {
    const block = this.getSourceBlock();
    if (!block) return [];
    return allDeclarations(block.workspace)
      .filter((item) => item.block !== block)
      .map((item) => item.name);
  }
  protected override doClassValidation_(value?: unknown): string | null {
    const name = String(value ?? '').trim();
    return checkName(name) === null ? name : null;
  }
  override onFinishEditing_(typed: string): void {
    const name = typed.trim();
    const taken = this.taken();
    if (checkName(name, taken) === null) return;
    if (name !== '') this.setValue(suggestName(name, taken));
  }
}

/** Raw C++. It can have several lines. */
export class CodeField extends OwnField {
  constructor(value: string) {
    super(value);
  }
  protected override paint(): number {
    const lines = (this.getValue() ?? '').split('\n');
    this.tall = Math.max(FIELD_HEIGHT, lines.length * 22 + 14);
    const width = Math.max(60, ...lines.map((line) => textWidth(line, 500, CODE_FONT, 15) + 24));
    this.box(width, 12, '#fff');
    lines.forEach((line, index) => {
      const text = make(
        Svg.TEXT,
        { x: 12, y: 24 + index * 22, style: `font: 500 15px ${CODE_FONT}; fill: ${INK}; white-space: pre` },
        this.canvas,
      );
      text.textContent = line;
    });
    return width;
  }
  protected override showEditor_(): void {
    const { DropDownDiv } = Blockly;
    const field = this as Blockly.Field;
    DropDownDiv.clearContent();
    const editor = document.createElement('textarea');
    editor.className = 'code-editor';
    editor.value = this.getValue() ?? '';
    editor.spellcheck = false;
    editor.rows = Math.min(12, Math.max(3, editor.value.split('\n').length + 1));
    editor.maxLength = 5000;
    editor.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' || (event.key === 'Enter' && event.ctrlKey)) DropDownDiv.hideIfOwner(field);
      event.stopPropagation();
    });
    DropDownDiv.getContentDiv().append(editor);
    showWindow(field, () => {
      this.setValue(editor.value.replaceAll('\r', '').replace(/\n+$/, ''));
      editor.remove();
    });
    editor.focus();
  }
}
