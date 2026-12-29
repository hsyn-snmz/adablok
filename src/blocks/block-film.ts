import * as Blockly from 'blockly/core';
import type { CircuitFacts } from '@shared/circuit/facts';
import { setEnvironment } from './environment';
import { setBlocklyLanguage } from './language';
import { refreshOutput } from './register';
import { blockDrawing } from './renderer';
import { prepareBlocks } from './workspace';

const LARGEST = 1;
/** Free space beside the blocks, in pixels. */
const MARGIN = 24;
/** Milliseconds until the hand holds the block, and how long it carries it. */
const GRAB = 700;
const CARRY = 1200;

export interface Spot {
  x: number;
  y: number;
}

/** Shows how a block is carried from the left into "repeat forever" on the right. Nobody can touch it. */
export class BlockFilm {
  private readonly workspace: Blockly.WorkspaceSvg;
  private readonly loop: Blockly.BlockSvg;
  private readonly block: Blockly.BlockSvg;
  private scale = LARGEST;
  private frame = 0;

  constructor(
    private readonly host: HTMLElement,
    facts: CircuitFacts,
    command: Blockly.serialization.blocks.State,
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
      zoom: { controls: false, wheel: false, startScale: LARGEST, minScale: 0.3 },
      move: { scrollbars: false, drag: false, wheel: false },
    });
    const add = (state: Blockly.serialization.blocks.State) =>
      Blockly.serialization.blocks.append(state, this.workspace) as Blockly.BlockSvg;
    this.loop = add({ type: 'loop', id: 'loop' });
    this.block = add(command);
    for (const block of this.workspace.getAllBlocks(false)) refreshOutput(block);
    this.arrange();
  }

  dispose(): void {
    cancelAnimationFrame(this.frame);
    this.workspace.dispose();
  }

  /** `onHand` gets the place of the hand in pixels of the host. */
  play(still: boolean, onHand: (spot: Spot) => void, onDone: () => void): void {
    const from = this.block.getRelativeToSurfaceXY();
    const offset = this.offset();
    const loop = this.loop.getRelativeToSurfaceXY();
    const to = { x: loop.x + offset.x, y: loop.y + offset.y };
    const start = performance.now();
    const step = () => {
      const share = still ? 1 : Math.min(1, Math.max(0, (performance.now() - start - GRAB) / CARRY));
      const eased = share < 0.5 ? 2 * share ** 2 : 1 - 2 * (1 - share) ** 2;
      const x = from.x + (to.x - from.x) * eased;
      // A hand never moves along a ruler.
      const y = from.y + (to.y - from.y) * eased - 34 * Math.sin(Math.PI * eased);
      this.block.moveTo(new Blockly.utils.Coordinate(x, y));
      onHand({ x: (x + 26) * this.scale, y: (y + this.block.height * 0.6) * this.scale });
      if (share < 1) {
        this.frame = requestAnimationFrame(step);
        return;
      }
      this.loop.getInput('DO')!.connection!.connect(this.block.previousConnection!);
      onDone();
    };
    step();
  }

  private offset(): Blockly.utils.Coordinate {
    return (this.loop.getInput('DO')!.connection as Blockly.RenderedConnection).getOffsetInBlock();
  }

  private arrange(): void {
    const { clientWidth, clientHeight } = this.host;
    const half = clientWidth / 2;
    const width = Math.max(this.loop.width, this.block.width + this.offset().x);
    // Both places have room for the whole block, however long its words are.
    this.scale = Math.min(LARGEST, (half - 2 * MARGIN) / width);
    this.workspace.setScale(this.scale);
    const middle = (part: number, own: number, height: number) =>
      new Blockly.utils.Coordinate(
        (part * half + half / 2) / this.scale - own / 2,
        clientHeight / this.scale / 2 - height / 2,
      );
    this.block.moveTo(middle(0, this.block.width, this.block.height));
    this.loop.moveTo(middle(1, width, this.loop.height));
  }
}
