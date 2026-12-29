import * as Blockly from 'blockly/core';
import type { CircuitFacts } from '@shared/circuit/facts';
import { setEnvironment } from './environment';
import { MENU_SCALE } from './flyout';
import { MADE } from './generator/program';
import { setBlocklyLanguage } from './language';
import { refreshOutput } from './register';
import { blockDrawing, type PathObject, type Ring } from './renderer';
import { loadBlocks, prepareBlocks, SECTIONS, type SavedBlocks } from './workspace';

/** Shows a program without letting anyone change it. The simulation marks the running block in it. */
export class BlockViewer {
  private readonly workspace: Blockly.WorkspaceSvg;
  private marked: string | null = null;
  private readonly watcher: ResizeObserver;

  /** `alone`: a single block in the place of a program. */
  constructor(
    host: HTMLElement,
    saved: SavedBlocks | null,
    facts: CircuitFacts,
    private readonly onPage = false,
    alone?: Blockly.serialization.blocks.State,
  ) {
    prepareBlocks();
    setBlocklyLanguage();
    setEnvironment({ facts });
    this.workspace = Blockly.inject(host, {
      ...blockDrawing(),
      plugins: { connectionChecker: 'smart' },
      media: './',
      sounds: false,
      readOnly: true,
      zoom: { controls: false, wheel: !onPage, startScale: MENU_SCALE * 0.92, maxScale: 1.6, minScale: 0.3 },
      move: { scrollbars: true, drag: true, wheel: false },
    });
    // Blockly opens a sound channel for every program; browsers only have some, and a page shows more than a hundred.
    const audio = this.workspace.getAudioManager() as unknown as { context?: AudioContext | undefined };
    void audio.context?.close();
    audio.context = undefined;
    Blockly.Events.disable();
    try {
      if (alone) refreshOutput(Blockly.serialization.blocks.append(alone, this.workspace));
      else {
        loadBlocks(this.workspace, saved);
        this.arrange();
        if (!onPage) this.fitWide();
      }
    } finally {
      Blockly.Events.enable();
    }
    this.watcher = new ResizeObserver(() => {
      Blockly.svgResize(this.workspace);
      this.showMarked();
    });
    this.watcher.observe(host);
  }

  /** True when the program would become too small to read in this width. */
  get tooWide(): boolean {
    const { left, right } = this.workspace.getBlocksBoundingBox();
    return (right - left) * 0.6 > this.workspace.getInjectionDiv().clientWidth;
  }

  /** The width that shows every block whole at the size of now. */
  get wholeWidth(): number {
    const { left, right } = this.workspace.getBlocksBoundingBox();
    return Math.ceil((right - left) * this.workspace.scale) + 24;
  }

  /** Makes a program on a page small enough for its width. Returns the height it needs. */
  fitWidth(): number {
    const { left, top, right, bottom } = this.workspace.getBlocksBoundingBox();
    const width = this.workspace.getInjectionDiv().clientWidth;
    const scale = Math.max(0.45, Math.min(this.workspace.scale * 0.9, (width - 24) / (right - left)));
    this.workspace.setScale(scale);
    this.workspace.scroll(12 - left * scale, 12 - top * scale);
    return Math.ceil((bottom - top) * scale) + 28;
  }

  /** Makes a program with long blocks a little smaller, as far as it stays easy to read. */
  private fitWide(): void {
    const { left, right } = this.workspace.getBlocksBoundingBox();
    const width = this.workspace.getInjectionDiv().clientWidth;
    if (width === 0) return;
    const { scale } = this.workspace;
    this.workspace.setScale(Math.max(scale * 0.78, Math.min(scale, (width - 28) / (right - left))));
    this.workspace.scroll(4, 4);
  }

  dispose(): void {
    this.watcher.disconnect();
    this.workspace.dispose();
  }

  /** Puts the sections below each other and leaves out the ones without blocks of the user. */
  private arrange(): void {
    let place = { x: 12, y: 12 };
    const tops = this.workspace.getTopBlocks(true);
    const order = [...SECTIONS.flatMap((type) => tops.filter((block) => block.type === type))];
    order.push(...tops.filter((block) => block.type === 'function'));
    for (const block of tops.filter((item) => !order.includes(item))) block.dispose(false);
    for (const block of order) {
      let own = block.type === 'loop' || block.type === 'function';
      for (let inner = block.getInputTargetBlock('DO'); inner; inner = inner.getNextBlock())
        own ||= inner.data !== MADE;
      if (!own) {
        block.dispose(false);
        continue;
      }
      const now = block.getRelativeToSurfaceXY();
      block.moveBy(place.x - now.x, place.y - now.y);
      place = { x: 12, y: block.getBoundingRectangle().bottom + 24 };
    }
    this.workspace.scroll(4, 4);
  }

  /** Marks one block and keeps it in view. */
  mark(id: string | null, ring: Ring): void {
    if (this.marked === id) return;
    this.ring(this.marked, null);
    this.marked = id;
    const block = id ? this.workspace.getBlockById(id) : null;
    if (!block) return;
    this.ring(id, ring);
    this.showMarked();
  }
  private showMarked(): void {
    // On a page the whole program is in view.
    if (this.onPage) return;
    const block = this.marked ? this.workspace.getBlockById(this.marked) : null;
    if (block) this.workspace.scrollBoundsIntoView(block.getBoundingRectangleWithoutChildren(), 24);
  }
  private ring(id: string | null, ring: Ring | null): void {
    const block = id ? this.workspace.getBlockById(id) : null;
    (block?.pathObject as PathObject | undefined)?.setRing(ring);
  }
}
