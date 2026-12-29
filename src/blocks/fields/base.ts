import * as Blockly from 'blockly/core';
import { blockLook } from '../look';
import { INK, lookOf, type GroupLook } from '../palette';
import { definition } from '../definitions';

const { Svg } = Blockly.utils;
export const make = Blockly.utils.dom.createSvgElement;
export const FIELD_HEIGHT = 38;
export const FONT = '"Lexend Variable", "Segoe UI", sans-serif';
export const CODE_FONT = '"JetBrains Mono Variable", Consolas, monospace';

const widths = new Map<string, number>();
let pen: CanvasRenderingContext2D | null = null;
export function textWidth(text: string, weight = 600, font = FONT, size = 17): number {
  const key = `${weight} ${size} ${font.length} ${text}`;
  let width = widths.get(key);
  if (width === undefined) {
    pen ??= document.createElement('canvas').getContext('2d')!;
    pen.font = `${weight} ${size}px ${font}`;
    width = pen.measureText(text).width;
    if (widths.size > 5000) widths.clear();
    widths.set(key, width);
  }
  return width;
}

/** A field that draws itself. It keeps a text as its value. */
export abstract class OwnField extends Blockly.Field<string> {
  protected canvas!: SVGGElement;
  protected tall = FIELD_HEIGHT;

  constructor(value: string) {
    super(Blockly.Field.SKIP_SETUP);
    this.SERIALIZABLE = true;
    this.setValue(value);
  }
  protected override initView(): void {
    this.canvas = make(Svg.G, {}, this.fieldGroup_!);
  }
  protected override render_(): void {
    this.canvas.textContent = '';
    this.size_ = new Blockly.utils.Size(this.paint(), this.tall);
  }
  override applyColour(): void {}
  protected override doClassValidation_(value?: unknown): string | null {
    return typeof value === 'string' || typeof value === 'number' ? String(value) : null;
  }
  /** Draws the field and returns its width. */
  protected abstract paint(): number;

  protected get look(): GroupLook {
    return lookOf(definition(this.getSourceBlock()?.type ?? '')?.group ?? 'pins');
  }
  protected write(text: string, x: number, color: string, weight = 600, size = 17): number {
    const element = make(
      Svg.TEXT,
      { x, y: this.tall / 2 + 6, style: `font: ${weight} ${size}px ${FONT}; fill: ${color}` },
      this.canvas,
    );
    element.textContent = text;
    return textWidth(text, weight, FONT, size);
  }
  protected box(width: number, radius: number, color: string, more: Record<string, string | number> = {}): void {
    make(Svg.RECT, { width, height: this.tall, rx: radius, style: `fill: ${color}`, ...more }, this.canvas);
  }
  protected line(path: string, color: string, transform = '', width = 2.2): void {
    make(
      Svg.PATH,
      {
        d: path,
        transform,
        style: 'fill: none',
        stroke: color,
        'stroke-width': width,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      this.canvas,
    );
  }
  protected chevron(x: number, color = '#6A7189'): void {
    this.line('M0 0l4.500 4.500L9 0', color, `translate(${x} 17)`);
  }
}

export interface Choice {
  value: string;
  label: string;
  /** Small text or colour in front of the label. */
  badge?: { text: string; color: string };
  picture?: string;
}
export interface ChoiceGroup {
  title?: string;
  note?: string;
  /** Several short choices side by side. */
  grid?: boolean;
  choices: Choice[];
}

/** Shows the small window of a field below or above it, never higher than the room there: a longer list scrolls. */
export function showWindow(field: Blockly.Field, onHide: () => void): void {
  const { DropDownDiv } = Blockly;
  const area = (field.getSourceBlock()!.workspace as Blockly.WorkspaceSvg).getInjectionDiv().getBoundingClientRect();
  const { top, bottom } = field.getScaledBBox();
  const room = Math.max(area.bottom - bottom, top - area.top) - 40;
  DropDownDiv.getContentDiv().style.maxHeight = `${Math.max(160, Math.min(460, room))}px`;
  DropDownDiv.setColour('#fff', 'rgb(27 32 54 / 18%)');
  DropDownDiv.showPositionedByField(field, onHide);
}

/** Opens a list below a field. The arrow keys move through it and Enter chooses. */
export function openList(own: OwnField, groups: ChoiceGroup[], choose: (value: string) => void): void {
  const { DropDownDiv } = Blockly;
  const field = own as Blockly.Field;
  // Clearing makes a new panel, so its content has to be asked for afterwards.
  DropDownDiv.clearContent();
  const content = DropDownDiv.getContentDiv();
  const list = document.createElement('div');
  list.className = 'pick-list';
  list.setAttribute('role', 'listbox');
  const add = <K extends keyof HTMLElementTagNameMap>(parent: HTMLElement, tag: K, className: string, text = '') => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    parent.append(element);
    return element;
  };
  for (const group of groups) {
    if (group.choices.length === 0 && !group.note) continue;
    if (group.title) add(list, 'strong', 'pick-title', group.title);
    if (group.note) add(list, 'p', 'pick-note', group.note);
    const holder = add(list, 'div', group.grid ? 'pick-grid' : 'pick-rows');
    for (const choice of group.choices) {
      const button = add(holder, 'button', 'pick');
      button.type = 'button';
      button.dataset['value'] = choice.value;
      button.setAttribute('role', 'option');
      button.setAttribute('aria-selected', String(choice.value === field.getValue()));
      if (choice.badge) add(button, 'b', '', choice.badge.text).style.background = choice.badge.color;
      if (choice.picture) add(button, 'img', '').src = choice.picture;
      add(button, 'span', '', choice.label);
      button.addEventListener('click', () => {
        DropDownDiv.hideIfOwner(field);
        choose(choice.value);
      });
    }
  }
  list.addEventListener('keydown', (event) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (event.key === 'Escape') DropDownDiv.hideIfOwner(field);
    if (!step) return;
    event.preventDefault();
    event.stopPropagation();
    const buttons = [...list.querySelectorAll('button')];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(index + step + buttons.length) % buttons.length]?.focus();
  });
  content.append(list);
  showWindow(field, () => list.remove());
  (list.querySelector<HTMLElement>('[aria-selected="true"]') ?? list.querySelector('button'))?.focus();
}

/** White box with a text and an arrow; on a circuit board it is a chip. */
export abstract class PickField extends OwnField {
  protected override paint(): number {
    const text = this.shown();
    const empty = text === '';
    const label = empty ? this.hint() : text;
    if (blockLook() === 'board') return this.paintChip(label, empty);
    const width = textWidth(label) + 44;
    if (empty) {
      make(
        Svg.RECT,
        { x: 1, y: 1, width: width - 2, height: 36, rx: 12, class: 'field-empty', style: 'fill: #fff' },
        this.canvas,
      );
    } else this.box(width, 12, '#fff');
    this.write(label, 14, empty ? '#444B63' : INK);
    this.chevron(width - 23);
    return width;
  }
  private paintChip(label: string, empty: boolean): number {
    const width = textWidth(label) + 46;
    const ink = empty ? this.look.text : '#fff';
    if (empty) {
      const style = `fill: rgb(0 0 0 / 20%); stroke: ${ink}`;
      make(Svg.RECT, { x: 1, y: 1, width: width - 2, height: 36, rx: 4, class: 'field-empty', style }, this.canvas);
    } else {
      make(Svg.RECT, { y: 3, width, height: 32, rx: 3, style: 'fill: #262A35; stroke: #0D0F15' }, this.canvas);
      let legs = '';
      for (let x = 9; x < width - 8; x += 13) legs += `M${x} 0h6v3h-6zM${x} 35h6v3h-6z`;
      make(Svg.PATH, { d: legs, style: 'fill: #CDD4DE; stroke: #7D8796; stroke-width: 0.8' }, this.canvas);
      make(Svg.PATH, { d: 'M0 14a5 5 0 0 1 0 10z', style: 'fill: #5C6373' }, this.canvas);
    }
    this.write(label, 14, ink);
    this.chevron(width - 23, ink);
    return width;
  }
  protected override showEditor_(): void {
    openList(this, this.groups(), (value) => this.setValue(value));
  }
  protected override getText_(): string {
    return this.shown();
  }
  /** Text of the current value; empty when nothing is chosen. */
  protected abstract shown(): string;
  protected hint(): string {
    return '';
  }
  protected abstract groups(): ChoiceGroup[];
}
