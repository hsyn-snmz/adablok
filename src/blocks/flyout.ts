import * as Blockly from 'blockly/core';

export const MENU_SCALE = 0.88;
export const MENU_WIDTH = 353;
const GAP = 13;

/** The panel with the blocks of a group. Its size does not follow the zoom of the program. */
export class BlockMenu extends Blockly.VerticalFlyout {
  /** Height of the search above the blocks, in pixels. */
  private head = 0;
  constructor(options: Blockly.Options) {
    super(options);
    this.autoClose = false;
  }
  override getFlyoutScale(): number {
    return MENU_SCALE;
  }
  setHead(height: number): void {
    if (height === this.head) return;
    this.head = height;
    if (this.isVisible()) this.reflow();
    this.position();
  }
  /** Width the program loses to the panel. */
  override getWidth(): number {
    return this.isVisible() ? this.width_ + GAP : 0;
  }
  protected override reflowInternal_(): void {
    this.workspace_.scale = MENU_SCALE;
    const widest = Math.max(
      0,
      ...this.getContents().map((item) => item.getElement().getBoundingRectangle().getWidth()),
    );
    const height = this.getContents().reduce(
      (sum, item) => sum + item.getElement().getBoundingRectangle().getHeight(),
      0,
    );
    this.targetWorkspace.getInjectionDiv().classList.toggle('menu-scrolls', height * MENU_SCALE + 40 > this.height_);
    const width = Math.min(620, Math.max(MENU_WIDTH, widest * MENU_SCALE + 38));
    if (width === this.width_) return;
    this.width_ = width;
    this.position();
    this.targetWorkspace.resizeContents();
    this.targetWorkspace.recordDragTargets();
  }
  protected override positionAt_(width: number, height: number, x: number, y: number): void {
    this.height_ = Math.max(0, height - this.head);
    super.positionAt_(width - GAP, this.height_, x, y + this.head);
    this.tellWidth();
  }
  override hide(): void {
    const wasOpen = this.isVisible();
    super.hide();
    this.tellWidth();
    // The panel closes while a block is being dragged out of it; its place must not delete that block.
    if (wasOpen) this.targetWorkspace?.recordDragTargets();
  }
  /** The paper behind the program starts where the panel ends. */
  private tellWidth(): void {
    const host = this.targetWorkspace?.getInjectionDiv().parentElement;
    host?.parentElement?.style.setProperty('--menu-width', `${this.getWidth()}px`);
  }
  protected override layout_(contents: Blockly.FlyoutItem[]): void {
    this.workspace_.scale = MENU_SCALE;
    let y = 20;
    for (const item of contents) {
      const element = item.getElement();
      const box = element.getBoundingRectangle();
      element.moveBy(20 - box.left, y - box.top);
      y += element.getBoundingRectangle().getHeight();
    }
  }
  /** Blocks dropped on the panel are deleted. While it is closed, the edge of the window does it. */
  override getClientRect(): Blockly.utils.Rect | null {
    const left = this.targetWorkspace.getInjectionDiv().getBoundingClientRect().left;
    const far = 1e9;
    return new Blockly.utils.Rect(-far, far, -far, this.isVisible() ? left + this.width_ : left - 8);
  }
}
