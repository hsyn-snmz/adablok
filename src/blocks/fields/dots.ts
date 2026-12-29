import * as Blockly from 'blockly/core';
import { DOT_COLUMNS, DOT_ROWS, isDot, PICTURES, readDots } from '../dots';
import { make, OwnField, showWindow } from './base';

const { Svg } = Blockly.utils;
const SCREEN = '#2A50E8';
const LIGHT = '#F4F8FF';
const SIZE = 4;

const dotsPath = (rows: readonly number[], size: number): string =>
  rows
    .flatMap((_, row) =>
      Array.from({ length: DOT_COLUMNS }, (_unused, column) =>
        isDot(rows, row, column) ? `M${column * size} ${row * size}h${size - 0.6}v${size - 0.6}h-${size - 0.6}z` : '',
      ),
    )
    .join('');

/** A sign for the LCD. A click opens a grid to draw it. */
export class DotsField extends OwnField {
  constructor() {
    super(PICTURES[0]!);
  }
  protected override paint(): number {
    const width = 54;
    this.box(width, 9, SCREEN, { stroke: '#17233F', 'stroke-width': 1.5 });
    make(
      Svg.PATH,
      { d: dotsPath(readDots(this.getValue() ?? ''), SIZE), transform: 'translate(9 3)', style: `fill: ${LIGHT}` },
      this.canvas,
    );
    this.chevron(36, LIGHT);
    return width;
  }
  protected override showEditor_(): void {
    const { DropDownDiv } = Blockly;
    DropDownDiv.clearContent();
    const editor = document.createElement('div');
    editor.className = 'dots-editor';
    const grid = document.createElement('div');
    grid.className = 'dots-grid';
    const buttons: HTMLButtonElement[] = [];
    const refresh = () => {
      const rows = readDots(this.getValue() ?? '');
      buttons.forEach((button, index) =>
        button.setAttribute('aria-pressed', String(isDot(rows, Math.floor(index / DOT_COLUMNS), index % DOT_COLUMNS))),
      );
    };
    /** While the mouse button is down, dots take the state of the first one. */
    let drawing: boolean | null = null;
    const paint = (index: number, on: boolean) => {
      const rows = readDots(this.getValue() ?? '');
      const bit = 1 << (DOT_COLUMNS - 1 - (index % DOT_COLUMNS));
      const row = Math.floor(index / DOT_COLUMNS);
      rows[row] = on ? rows[row]! | bit : rows[row]! & ~bit;
      this.setValue(rows.join(','));
      refresh();
    };
    for (let index = 0; index < DOT_COLUMNS * DOT_ROWS; index++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', `${Math.floor(index / DOT_COLUMNS) + 1} · ${(index % DOT_COLUMNS) + 1}`);
      const change = () => button.getAttribute('aria-pressed') !== 'true';
      button.addEventListener('pointerdown', () => paint(index, (drawing = change())));
      button.addEventListener('pointerenter', (event) => {
        if (event.buttons !== 1) drawing = null;
        if (drawing !== null) paint(index, drawing);
      });
      // The keyboard gives a click without a pointer.
      button.addEventListener('click', (event) => event.detail === 0 && paint(index, change()));
      buttons.push(button);
      grid.append(button);
    }
    const ready = document.createElement('div');
    ready.className = 'dots-ready';
    PICTURES.forEach((picture, number) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', String(number + 1));
      const drawingOf = make(Svg.SVG, { viewBox: '0 0 20 32', width: 20, height: 32 }, button);
      make(Svg.PATH, { d: dotsPath(readDots(picture), SIZE), fill: LIGHT }, drawingOf);
      button.addEventListener('click', () => {
        this.setValue(picture);
        refresh();
      });
      ready.append(button);
    });
    editor.append(grid, ready);
    editor.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') DropDownDiv.hideIfOwner(this as Blockly.Field);
    });
    DropDownDiv.getContentDiv().append(editor);
    showWindow(this as Blockly.Field, () => editor.remove());
    refresh();
    buttons[0]!.focus();
  }
}
