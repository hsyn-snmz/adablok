import * as Blockly from 'blockly/core';
import { environment } from '../environment';
import { blockLook } from '../look';
import { BLOCK_ICONS, INK, lookOf } from '../palette';
import type { GroupId, OptionDef } from '../types';
import { FONT, make, OwnField, PickField, textWidth, type ChoiceGroup } from './base';

const { Svg } = Blockly.utils;

/** Coloured square with the drawing of the block; on a circuit board only the drawing is printed. */
export class IconField extends OwnField {
  protected override tall = 36;
  constructor(
    private readonly icon: string,
    private readonly group: GroupId,
  ) {
    super(icon);
    this.EDITABLE = false;
    this.SERIALIZABLE = false;
  }
  protected override paint(): number {
    const { tile, mark } = lookOf(this.group);
    if (blockLook() === 'board') {
      this.line(BLOCK_ICONS[this.icon] ?? '', mark, 'translate(0 6)');
      return 25;
    }
    this.box(36, 11, tile);
    this.line(BLOCK_ICONS[this.icon] ?? '', mark, 'translate(6 6)');
    return 36;
  }
  protected override getText_(): string {
    return '';
  }
}

export class LabelField extends OwnField {
  constructor(text: string) {
    super(text);
    this.EDITABLE = false;
    this.SERIALIZABLE = false;
  }
  protected override paint(): number {
    return this.write(this.getValue() ?? '', 0, this.look.text);
  }
}

/** One of a few fixed choices. */
export class OptionField extends PickField {
  constructor(
    private readonly options: OptionDef[],
    private readonly key: string | undefined,
  ) {
    super(options[0]!.value);
  }
  private label(option: OptionDef): string {
    return option.label ?? environment().t(`blocks.options.${this.key}.${option.value}`);
  }
  protected override shown(): string {
    const value = this.getValue() ?? '';
    const option = this.options?.find((item) => item.value === value);
    return option ? this.label(option) : value;
  }
  protected override groups(): ChoiceGroup[] {
    return [{ choices: this.options.map((option) => ({ value: option.value, label: this.label(option) })) }];
  }
}

const NOTES = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784, 880, 988];
/** Two black keys of the piano that some melodies need; the list does not offer them. */
const SHARPS = [415, 622];
export class NoteField extends PickField {
  constructor() {
    super('262');
  }
  private noteName(value: string): string {
    return [...NOTES, ...SHARPS].includes(Number(value)) ? environment().t(`blocks.options.note.${value}`) : value;
  }
  protected override shown(): string {
    return this.noteName(this.getValue() ?? '');
  }
  protected override groups(): ChoiceGroup[] {
    const choices = NOTES.map((note) => ({ value: String(note), label: this.noteName(String(note)) }));
    return [
      { grid: true, choices: choices.slice(0, 7) },
      { grid: true, choices: choices.slice(7) },
    ];
  }
}

/** ON / OFF. A click changes it. */
export class SwitchField extends OwnField {
  constructor() {
    super('HIGH');
  }
  protected override getText_(): string {
    return environment().t(`blocks.options.level.${this.getValue()}`);
  }
  protected override paint(): number {
    const on = this.getValue() === 'HIGH';
    const text = this.getText_();
    if (blockLook() === 'board') return this.paintSlider(text, on);
    const width = textWidth(text) + 52;
    this.box(width, 19, on ? '#FFC933' : '#59617C');
    this.write(text, on ? 12 : 40, on ? '#2B2100' : '#fff');
    make(Svg.CIRCLE, { cx: on ? width - 19 : 19, cy: 19, r: 15, style: 'fill: #fff' }, this.canvas);
    return width;
  }
  /** Slide switch in a metal frame. */
  private paintSlider(text: string, on: boolean): number {
    const words = textWidth(text, 700, FONT, 15) + 20;
    const width = words + 42;
    const knob = on ? width - 36 : 7;
    const part = (x: number, y: number, wide: number, high: number, radius: number, style: string) =>
      make(Svg.RECT, { x, y, width: wide, height: high, rx: radius, style }, this.canvas);
    part(0, 1, width, 36, 5, 'fill: #D3DAE3; stroke: #6F7A89');
    part(5, 7, width - 10, 24, 2, 'fill: #161920');
    part(knob, 5, 29, 28, 3, 'fill: #5A6374; stroke: #0D0F15');
    this.line('M0 0v16M6.500 0v16M13 0v16', '#99A4B6', `translate(${knob + 8} 11)`, 2);
    this.write(text, on ? 15 : 48, on ? '#FFE45C' : '#D7DEEA', 700, 15);
    return width;
  }
  protected override showEditor_(): void {
    this.setValue(this.getValue() === 'HIGH' ? 'LOW' : 'HIGH');
  }
}

/** Name of a function. A click opens the window that changes it. */
export class PillField extends OwnField {
  constructor(value: string) {
    super(value);
  }
  protected override paint(): number {
    const text = this.getValue() ?? '';
    const width = textWidth(text) + 28;
    make(
      Svg.RECT,
      {
        x: 1,
        y: 1,
        width: width - 2,
        height: 36,
        rx: 18,
        style: 'fill: #fff',
        stroke: this.look.edge,
        'stroke-width': 2,
      },
      this.canvas,
    );
    this.write(text, 14, INK);
    return width;
  }
  protected override showEditor_(): void {
    const block = this.getSourceBlock();
    if (block) environment().editFunction(block);
  }
}
