import * as Blockly from 'blockly/core';
import { definition } from '../definitions';
import { BOARDS, GOLD, GOLD_EDGE, LIT } from '../palette';
import { Constants, Info, isBare, PathObject, Renderer, type Ring } from './shapes';

const { zelos, blockRendering } = Blockly;
const { Types } = blockRendering;
const { Svg } = Blockly.utils;

/** Middle of the copper line, from the left edge of a block. */
const LINE = 17;
/** How far the blocks inside an opening are moved to the right. */
const ARM = 34;
const JOINT = 10;
/** From the edge of an opening to the copper line that goes into it. */
const ABOVE = 11;
const BELOW = 12;

class BoardConstants extends Constants {
  override readonly lead = ARM - 1;
  override readonly wordLead = ARM + 32;
  override readonly tail = 36;
  override readonly valueRoom = 8;

  constructor() {
    super();
    this.CORNER_RADIUS = 5;
    this.NOTCH_WIDTH = JOINT;
    this.NOTCH_HEIGHT = 0;
    this.STATEMENT_INPUT_PADDING_LEFT = ARM;
  }
  /** Boards have straight edges; the gold rings show where they join. */
  override makeNotch() {
    return {
      type: this.SHAPES.NOTCH,
      width: JOINT,
      height: 0,
      pathLeft: ` h${JOINT} `,
      pathRight: ` h-${JOINT} `,
    };
  }
}

/** Half a ring at an edge. Two joined boards make a whole one. */
const half = (x: number, y: number, radius: number, side: 'up' | 'down' | 'left' | 'right'): string => {
  const flat = side === 'up' || side === 'down';
  const sweep = side === 'up' || side === 'right' ? 1 : 0;
  return flat
    ? `M${x - radius} ${y}a${radius} ${radius} 0 0 ${sweep} ${2 * radius} 0z`
    : `M${x} ${y - radius}a${radius} ${radius} 0 0 ${sweep} 0 ${2 * radius}z`;
};

interface Drawing {
  /** Copper line the program runs along. */
  line: string;
  pads: string;
  holes: string;
  /** Light bright edge at the top. */
  shine: string;
  led: { x: number; y: number } | null;
}

/** What is printed on the board, from the measures Blockly has worked out. */
function drawingOf(info: Info, block: Blockly.BlockSvg): Drawing {
  const drawing: Drawing = { line: '', pads: '', holes: '', shine: '', led: null };
  if (isBare(block) || block.isInsertionMarker()) return drawing;
  const ring = (x: number, y: number, side: Parameters<typeof half>[3], size = 8) => {
    drawing.pads += half(x, y, size, side);
    drawing.holes += half(x, y, size - 4.5, side);
  };
  if (block.outputConnection) {
    if (block.outputConnection.getCheck()?.[0] === 'Boolean') return drawing;
    ring(0, info.height / 2, 'right', 7);
    ring(info.width, info.height / 2, 'left', 7);
    return drawing;
  }
  const { height } = info;
  const width = info.topRow.width;
  const openings = info.rows.filter((row) => row.hasStatement).map((row) => [row.yPos, row.yPos + row.height] as const);
  for (const [top, bottom] of openings) {
    ring(ARM + LINE, top, 'up');
    ring(ARM + LINE, bottom, 'down');
    drawing.line += `M${LINE} ${top - ABOVE}H${ARM + LINE - 6}q6 0 6 6V${top}`;
    drawing.line += `M${ARM + LINE} ${bottom}v${BELOW - 6}q0 6-6 6H${LINE}`;
  }
  const words = info.rows.find((row) => Types.isInputRow(row) && !row.hasStatement);
  const middle = words ? words.yPos + words.height / 2 : height / 2;
  if (block.previousConnection) {
    ring(LINE, 0, 'down');
    drawing.line += `M${LINE} 0V${block.nextConnection ? height : middle}`;
    if (block.nextConnection) ring(LINE, height, 'up');
  } else if (block.type === 'loop' && openings[0]) {
    // The program goes back to the top.
    const top = openings[0][0] - ABOVE;
    drawing.line += `M${LINE} ${top}V${openings.at(-1)![1] + BELOW}M${LINE - 6} ${top + 32}l6-8 6 8`;
  }
  drawing.shine = `M6 2.500H${width - 6}`;
  if (words) drawing.led = { x: words.xPos + words.width - 22, y: middle - 4 };
  return drawing;
}

class BoardPathObject extends PathObject {
  private parts: Record<'shine' | 'line' | 'pads' | 'holes' | 'led', SVGElement> | null = null;
  private halo: SVGElement | null = null;
  private trace = '';

  /** Draws the copper line, the rings and the small light, below the fields and the blocks inside. */
  setDrawing(drawing: Drawing, trace: string): void {
    if (!drawing.pads && !drawing.line) {
      if (this.parts) for (const part of Object.values(this.parts)) part.remove();
      this.parts = null;
      return;
    }
    this.trace = trace;
    if (!this.parts) {
      const path = (style: string) =>
        Blockly.utils.dom.createSvgElement(Svg.PATH, { style: `${style}; pointer-events: none` });
      this.parts = {
        shine: path('fill: none; stroke: rgb(255 255 255 / 35%); stroke-width: 1.5'),
        line: path('fill: none; stroke-width: 4.5; stroke-linejoin: round'),
        pads: path(`fill: ${GOLD}; stroke: ${GOLD_EDGE}`),
        holes: path('fill: #3a2a06'),
        led: path('stroke-linejoin: round'),
      };
      this.svgPath.after(...Object.values(this.parts));
    }
    const { shine, line, pads, holes, led } = this.parts;
    shine.setAttribute('d', drawing.shine);
    line.setAttribute('d', drawing.line);
    pads.setAttribute('d', drawing.pads);
    holes.setAttribute('d', drawing.holes);
    led.setAttribute('d', drawing.led ? `M${drawing.led.x} ${drawing.led.y}h12v8h-12z` : '');
    this.showLight();
  }
  override setRing(ring: Ring | null): void {
    super.setRing(ring);
    this.showLight();
  }
  private showLight(): void {
    if (!this.parts) return;
    const lit = this.ring === 'running';
    this.parts.line.style.stroke = lit ? LIT : this.trace;
    this.parts.led.style.fill = lit ? LIT : 'rgb(255 255 255 / 45%)';
    this.parts.led.style.stroke = lit ? 'rgb(255 242 122 / 55%)' : 'none';
    this.parts.led.style.strokeWidth = '6';
  }
  /** Boards are dark, so the coloured line gets a white one below it. */
  protected override drawRing(): void {
    super.drawRing();
    this.halo?.remove();
    this.halo = null;
    const ring = this.svgRoot.querySelector(':scope > .block-ring');
    if (!ring) return;
    this.halo = ring.cloneNode() as SVGElement;
    this.halo.setAttribute('class', 'block-halo');
    this.halo.setAttribute('stroke', '#fff');
    this.halo.setAttribute('stroke-width', '9');
    ring.before(this.halo);
  }
  override setPath(path: string): void {
    super.setPath(path);
    this.halo?.setAttribute('d', path);
  }
}

class BoardDrawer extends zelos.Drawer {
  override draw(): void {
    super.draw();
    const { group } = definition(this.block_.type) ?? { group: 'pins' as const };
    (this.block_.pathObject as BoardPathObject).setDrawing(
      drawingOf(this.info_ as unknown as Info, this.block_),
      BOARDS[group].trace,
    );
  }
}

/** Every block is a small circuit board. Its measures stay close to those of the coloured blocks. */
export class BoardRenderer extends Renderer {
  protected override makeConstants_(): Constants {
    return new BoardConstants();
  }
  protected override makeDrawer_(block: Blockly.BlockSvg, info: Blockly.blockRendering.RenderInfo): BoardDrawer {
    return new BoardDrawer(block, info as Info);
  }
  override makePathObject(root: SVGElement, style: Blockly.Theme.BlockStyle): BoardPathObject {
    return new BoardPathObject(root, style, this.getConstants());
  }
}
