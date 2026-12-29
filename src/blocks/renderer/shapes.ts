import * as Blockly from 'blockly/core';
import { FONT } from '../fields/base';
import { INK } from '../palette';

const { zelos, blockRendering } = Blockly;
const { Types } = blockRendering;
const { Svg } = Blockly.utils;

export const RADIUS = 9;
const EDGE = 10;
const ROW = 38;
const FOOT = 26;

export class Constants extends zelos.ConstantProvider {
  /** Space before the first field of a command, before the words between two openings, and after the last field. */
  readonly lead: number = 10;
  readonly wordLead: number = 20;
  readonly tail: number = 16;
  /** More space at the two ends of a value. */
  readonly valueRoom: number = 0;

  constructor() {
    super();
    this.CORNER_RADIUS = RADIUS;
    this.NOTCH_WIDTH = 28;
    this.NOTCH_HEIGHT = 6;
    this.NOTCH_OFFSET_LEFT = 12;
    this.STATEMENT_INPUT_NOTCH_OFFSET = 12;
    this.STATEMENT_INPUT_PADDING_LEFT = 18;
    this.MIN_BLOCK_HEIGHT = 58;
    this.ADD_START_HATS = false;
    this.MEDIUM_PADDING = 10;
    this.LARGE_PADDING = 10;
    this.TOP_ROW_MIN_HEIGHT = EDGE;
    this.TOP_ROW_PRECEDES_STATEMENT_MIN_HEIGHT = EDGE;
    this.BOTTOM_ROW_MIN_HEIGHT = EDGE;
    this.BOTTOM_ROW_AFTER_STATEMENT_MIN_HEIGHT = FOOT - RADIUS;
    this.EMPTY_STATEMENT_INPUT_HEIGHT = 42;
    this.EMPTY_INLINE_INPUT_HEIGHT = 38;
    this.EMPTY_INLINE_INPUT_PADDING = 40;
    this.MAX_DYNAMIC_CONNECTION_SHAPE_WIDTH = 30;
    // Fields inside white pills keep their own box; the block around them is not drawn.
    this.FULL_BLOCK_FIELDS = false;
    this.FIELD_TEXT_FONTFAMILY = FONT;
    this.FIELD_TEXT_FONTWEIGHT = '600';
    this.FIELD_BORDER_RECT_RADIUS = 12;
    this.FIELD_BORDER_RECT_HEIGHT = ROW;
    this.FIELD_BORDER_RECT_X_PADDING = 14;
    this.INSERTION_MARKER_OPACITY = 0.25;
  }

  override makeNotch() {
    return {
      type: this.SHAPES.NOTCH,
      width: 28,
      height: 6,
      pathLeft: ' c5 0 4 6 9 6 h10 c5 0 4 -6 9 -6 ',
      pathRight: ' c-5 0 -4 6 -9 6 h-10 c-5 0 -4 -6 -9 -6 ',
    };
  }

  /** Questions are hexagons, all other values are round. */
  override shapeFor(connection: Blockly.RenderedConnection) {
    if (connection.type === Blockly.ConnectionType.NEXT_STATEMENT) return this.NOTCH!;
    if (connection.type === Blockly.ConnectionType.PREVIOUS_STATEMENT) return this.NOTCH!;
    return connection.getCheck()?.[0] === 'Boolean' ? this.HEXAGONAL! : this.ROUNDED!;
  }
}

/** Shadow blocks are only a field: no body, no padding. */
export const isBare = (block: Blockly.Block): boolean => block.isShadow() && !!block.outputConnection;

export class Info extends zelos.RenderInfo {
  private readonly bare: boolean;
  declare readonly constants_: Constants;

  constructor(renderer: Blockly.zelos.Renderer, block: Blockly.BlockSvg) {
    super(renderer, block);
    this.bare = isBare(block);
    const above = block.getPreviousBlock();
    this.topRow.hasLeftSquareCorner = () => !!block.outputConnection || !!above;
    this.bottomRow.hasLeftSquareCorner = () => !!block.outputConnection || !!block.getNextBlock();
  }

  protected override adjustXPosition_(): void {}
  protected override finalizeVerticalAlignment_(): void {}

  override getInRowSpacing_(
    prev: Blockly.blockRendering.Measurable | null,
    next: Blockly.blockRendering.Measurable | null,
  ): number {
    if (prev && next && Types.isLeftSquareCorner(prev)) {
      if (Types.isPreviousConnection(next) || Types.isNextConnection(next))
        return this.constants_.NOTCH_OFFSET_LEFT - prev.width;
    }
    if (!next && prev && !this.outputConnection) return this.constants_.tail;
    if (!prev && next && !this.outputConnection && !Types.isStatementInput(next)) {
      if (Types.isField(next) || Types.isInlineInput(next)) return this.constants_.lead;
    }
    return super.getInRowSpacing_(prev, next);
  }
  /** The words between two openings, such as "else", start where the inner blocks do. */
  protected override addElemSpacing_(): void {
    super.addElemSpacing_();
    this.rows.forEach((row, index) => {
      const first = row.elements[0];
      if (index > 1 && Types.isInputRow(row) && !row.hasStatement && first && Types.isSpacer(first))
        first.width = this.constants_.wordLead;
    });
  }

  /** Every row gets the height of the design; big blocks inside make it grow evenly. */
  private setHeights(): void {
    const isValue = !!this.outputConnection;
    for (const [index, row] of this.rows.entries()) {
      if (Types.isInputRow(row)) {
        if (row.hasStatement) continue;
        const tallest = Math.max(0, ...row.elements.filter((item) => !Types.isSpacer(item)).map((item) => item.height));
        if (this.bare) row.height = tallest;
        else if (isValue) row.height = Math.max(42, tallest + 6);
        else {
          const before = this.rows[index - 1];
          const after = this.rows[index + 1];
          const between = Types.isSpacer(before!) && before.followsStatement && Types.isSpacer(after!);
          const plain = row.elements.every((item) => Types.isSpacer(item) || item.height < 25 || isLabel(item));
          row.height = between && plain ? 28 : Math.max(ROW, tallest - 8);
        }
      } else if (isValue && (Types.isTopRow(row) || Types.isBottomRow(row))) row.height = 0;
      else if (Types.isSpacer(row)) {
        const before = this.rows[index - 1]!;
        const after = this.rows[index + 1]!;
        if (Types.isTopRow(before) || (Types.isBottomRow(after) && !row.followsStatement)) row.height = 0;
        else row.height = row.followsStatement && Types.isBottomRow(after) ? RADIUS : EDGE;
      }
    }
  }

  protected override finalizeOutputConnection_(): void {
    if (!this.bare || !this.outputConnection) return super.finalizeOutputConnection_();
    const height = this.rows.reduce((sum, row) => sum + row.height, 0);
    this.height = height;
    this.outputConnection.height = height;
    this.outputConnection.width = 0;
    this.outputConnection.startX = 0;
    this.outputConnection.connectionOffsetY = height / 2;
    this.outputConnection.connectionOffsetX = 0;
    if (this.rightSide) {
      this.rightSide.height = height;
      this.rightSide.width = 0;
      this.rightSide.centerline = height / 2;
      this.rightSide.xPos = this.width;
    }
    this.startX = 0;
  }
  protected override finalizeHorizontalAlignment_(): void {
    if (!this.bare) super.finalizeHorizontalAlignment_();
  }

  protected override getNegativeSpacing_(item: Blockly.blockRendering.Measurable): number {
    // Zelos moves the fields of values close to the round ends.
    return Math.max(0, super.getNegativeSpacing_(item) - this.constants_.valueRoom);
  }

  override finalize_(): void {
    this.setHeights();
    super.finalize_();
  }
}
const isLabel = (item: Blockly.blockRendering.Measurable): boolean =>
  Types.isField(item) && !(item as Blockly.blockRendering.Field).isEditable;

export type Ring = 'running' | 'problem' | 'shown';
const RING_COLORS: Record<Ring | 'selected', string> = {
  selected: INK,
  running: '#FF7A1A',
  problem: '#B3123A',
  shown: '#1463E0',
};

export class PathObject extends zelos.PathObject {
  protected outline = '';
  private ringPath: SVGElement | null = null;
  protected ring: Ring | null = null;
  private selected = false;

  override setPath(path: string): void {
    super.setPath(path);
    this.outline = path;
    this.ringPath?.setAttribute('d', path);
  }
  override applyColour(block: Blockly.BlockSvg): void {
    super.applyColour(block);
    const bare = isBare(block);
    this.svgPath.setAttribute('stroke', bare ? 'none' : block.getColourTertiary());
    this.svgPath.setAttribute('stroke-width', '2');
    if (bare) this.svgPath.setAttribute('fill', 'transparent');
  }
  override updateSelected(enable: boolean): void {
    this.setClass_('blocklySelected', enable);
    this.selected = enable;
    this.drawRing();
  }
  /** A coloured line around the block, for example while it runs. */
  setRing(ring: Ring | null): void {
    if (this.ring === ring) return;
    this.ring = ring;
    this.drawRing();
  }
  protected drawRing(): void {
    const kind = this.ring ?? (this.selected ? 'selected' : null);
    this.ringPath?.remove();
    this.ringPath = null;
    if (!kind) return;
    this.ringPath = Blockly.utils.dom.createSvgElement(
      Svg.PATH,
      {
        d: this.outline,
        class: 'block-ring',
        fill: 'none',
        stroke: RING_COLORS[kind],
        'stroke-width': kind === 'selected' ? 4 : 5,
        'stroke-linejoin': 'round',
        'pointer-events': 'none',
      },
      this.svgRoot,
    );
  }
}

export class Renderer extends zelos.Renderer {
  protected override makeConstants_(): Constants {
    return new Constants();
  }
  protected override makeRenderInfo_(block: Blockly.BlockSvg): Info {
    return new Info(this, block);
  }
  override makePathObject(root: SVGElement, style: Blockly.Theme.BlockStyle): PathObject {
    return new PathObject(root, style, this.getConstants());
  }
}
