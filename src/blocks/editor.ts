import * as Blockly from 'blockly/core';
import { circuitFacts } from '@shared/circuit/facts';
import type { Circuit } from '@shared/project-schema';
import {
  allDeclarations,
  declarationsOf,
  functionState,
  usesOf,
  type Declaration,
  type FunctionState,
} from './declarations';
import { definition, argOf, PART_BLOCKS } from './definitions';
import { environment, setEnvironment } from './environment';
import { PinField } from './fields/pin';
import { BlockMenu, MENU_SCALE } from './flyout';
import { AUTO, generate, MADE, OWN_PREFIX, type AutoLine, type GeneratedCode } from './generator/program';
import { setBlocklyLanguage } from './language';
import { menuFor, NEW_FUNCTION, NEW_VARIABLE, type MenuChoice, type View } from './menu';
import { changeState, refreshOutput, type AppBlock } from './register';
import { blockDrawing, type PathObject, type Ring } from './renderer';
import type { BlockState, ShadowSpec } from './types';
import { loadBlocks, prepareBlocks, saveBlocks, SECTIONS, type SavedBlocks } from './workspace';

/** The kind of part a block belongs to, or the part at the pin it uses. */
function partOfBlock(block: Blockly.Block): string | undefined {
  for (const [part, blocks] of PART_BLOCKS) if (blocks.some((item) => item.id === block.type)) return part;
  for (const { connection } of block.inputList) {
    const pin = connection?.targetBlock();
    if (pin?.type === 'pin') return environment().facts?.target(String(pin.getFieldValue('PIN')))?.type;
  }
  return undefined;
}

export interface EditorEvents {
  onChange: (blocks: SavedBlocks) => void;
  onCode: (code: GeneratedCode) => void;
  onSelect: (block: string | null) => void;
  onHistory: (canUndo: boolean, canRedo: boolean) => void;
  onZoom: (scale: number) => void;
  onMenuClosed: () => void;
  newVariable: () => void;
  newFunction: () => void;
  /** `part` is the kind of part that the block works with. */
  help: (type: string, part?: string) => void;
  editVariable: (name: string) => void;
}

export interface NewVariable {
  name: string;
  type: string;
  value: string;
}

const { Events } = Blockly;
const AREA_GAP = 28;
const isData = (block: Blockly.Block, mark: string) => block.data === mark;
const contentOf = (section: Blockly.Block | undefined): Blockly.Block[] => {
  const blocks: Blockly.Block[] = [];
  for (let block = section?.getInputTargetBlock('DO') ?? null; block; block = block.getNextBlock()) blocks.push(block);
  return blocks;
};

let prepared = false;
function prepareEditor(): void {
  prepareBlocks();
  if (prepared) return;
  prepared = true;
  Blockly.Scrollbar.scrollbarThickness = 10;
  Blockly.registry.register(Blockly.registry.Type.FLYOUTS_VERTICAL_TOOLBOX, 'smart', BlockMenu);
}

/** The block area. It owns the Blockly workspace and tells the app what changed. */
export class BlockEditor {
  readonly workspace: Blockly.WorkspaceSvg;
  private view: View = 'basic';
  private choice: MenuChoice | null = null;
  private parts: ReadonlySet<string> = new Set();
  private timer = 0;
  private lastSaved = '';
  private menuState = '';
  /** How far the program was pushed aside by the panel, and where that left it. */
  private pushed: { by: number; at: number } | null = null;
  private rings = new Map<string, Ring>();
  private readonly watcher: ResizeObserver;
  code: GeneratedCode | null = null;

  constructor(
    host: HTMLElement,
    saved: SavedBlocks | null,
    circuit: Circuit,
    private readonly events: EditorEvents,
  ) {
    prepareEditor();
    setBlocklyLanguage();
    this.setCircuit(circuit);
    this.workspace = Blockly.inject(host, {
      ...blockDrawing(),
      plugins: { connectionChecker: 'smart', flyoutsVerticalToolbox: 'smart' },
      toolbox: { kind: 'flyoutToolbox', contents: [] },
      media: './',
      sounds: false,
      trashcan: false,
      grid: { spacing: 25, length: 2, colour: '#D9DEE8', snap: false },
      zoom: { controls: false, wheel: true, startScale: MENU_SCALE, maxScale: 2, minScale: 0.35, scaleSpeed: 1.1 },
      move: { scrollbars: true, drag: true, wheel: false },
    });
    this.menu.hide();
    this.registerMenu();
    this.workspace.registerButtonCallback(NEW_VARIABLE, () => this.events.newVariable());
    this.workspace.registerButtonCallback(NEW_FUNCTION, () => this.events.newFunction());
    Events.disable();
    try {
      loadBlocks(this.workspace, saved);
      this.placeSections();
    } finally {
      Events.enable();
    }
    this.workspace.clearUndo();
    this.workspace.addChangeListener(this.listen);
    this.watcher = new ResizeObserver(() => Blockly.svgResize(this.workspace));
    this.watcher.observe(host);
    this.recompute();
    this.placeFunctions(saved);
    this.lastSaved = JSON.stringify(saveBlocks(this.workspace));
    this.showStart();
  }

  dispose(): void {
    if (this.timer) this.flush();
    this.watcher.disconnect();
    this.workspace.dispose();
  }

  private get menu(): BlockMenu {
    return this.workspace.getFlyout() as BlockMenu;
  }

  // --- Changes ---------------------------------------------------------------------------------------
  private readonly listen = (event: Blockly.Events.Abstract): void => {
    if (event.type === Events.SELECTED) {
      const id = (event as Blockly.Events.Selected).newElementId ?? null;
      this.events.onSelect(id && this.workspace.getBlockById(id) ? id : null);
      return;
    }
    if (event.type === Events.VIEWPORT_CHANGE) {
      this.events.onZoom(this.workspace.getScale());
      return;
    }
    if (event.type === Events.BLOCK_DRAG) {
      const drag = event as Blockly.Events.BlockDrag;
      if (drag.isStart) this.takeOver(this.workspace.getBlockById(drag.blockId ?? ''));
      else this.schedule();
      return;
    }
    if (event.isUiEvent) return;
    if (event.type === Events.BLOCK_CHANGE) this.follow(event as Blockly.Events.BlockChange);
    this.schedule();
  };

  private schedule(): void {
    cancelAnimationFrame(this.timer);
    this.timer = requestAnimationFrame(() => this.flush());
  }

  private flush(): void {
    cancelAnimationFrame(this.timer);
    this.timer = 0;
    if (this.workspace.isDragging()) return this.schedule();
    this.recompute();
    const saved = saveBlocks(this.workspace);
    const text = JSON.stringify(saved);
    if (text !== this.lastSaved) {
      this.lastSaved = text;
      this.events.onChange(saved);
    }
  }

  private recompute(): void {
    for (const block of this.workspace.getAllBlocks(false)) refreshOutput(block);
    this.code = generate(this.workspace, environment().facts!);
    Events.disable();
    try {
      this.showAutoLines(this.code.auto);
      this.placeSections();
    } finally {
      Events.enable();
    }
    // All blocks are looked at: a pale one gets its colour back when it is joined to the program.
    for (const block of this.workspace.getAllBlocks(false)) {
      const shape = definition(block.type)?.shape;
      const loose = !block.getParent() && shape !== 'section' && shape !== 'function';
      block.getSvgRoot().classList.toggle('detached', loose);
    }
    this.events.onCode(this.code);
    this.events.onHistory(this.workspace.getUndoStack().length > 0, this.workspace.getRedoStack().length > 0);
    this.refreshMenu();
  }

  /** Follow-up changes that belong to the same step as the user's change. */
  private follow(event: Blockly.Events.BlockChange): void {
    const block = this.workspace.getBlockById(event.blockId ?? '');
    // While undoing, the follow-ups are undone by their own events.
    if (!block || !event.recordUndo) return;
    this.takeOver(block.isShadow() ? block.getParent() : block);
    if (event.element !== 'field') return;
    this.asOneStep(event.group, () => {
      const arg = argOf(definition(block.type)!, event.name ?? '');
      if (arg?.kind === 'newName' || (block.type === 'function' && event.name === 'NAME'))
        this.renameUses(block, String(event.oldValue));
      if (block.type === 'var_create' && event.name === 'TYPE') this.fitValue(block);
      if (block.type === 'pin' && block.getParent()?.type === 'pin_mode') {
        const pin = String(event.newValue);
        if (environment().facts?.needsPullUp(pin)) block.getParent()!.setFieldValue('INPUT_PULLUP', 'MODE');
      }
    });
  }

  private asOneStep(group: string | null, run: () => void): void {
    const before = Events.getGroup();
    Events.setGroup(group || true);
    try {
      run();
    } finally {
      Events.setGroup(before);
    }
  }

  private renameUses(block: Blockly.Block, oldName: string): void {
    const [declaration] = declarationsOf(block);
    if (!declaration) return;
    for (const use of usesOf(declaration, oldName)) use.block.setFieldValue(declaration.name, use.field);
  }

  /** A new text variable gets a text as its first value, not a number. */
  private fitValue(block: Blockly.Block): void {
    const connection = block.getInput('VALUE')?.connection;
    const type = String(block.getFieldValue('TYPE'));
    const wanted = firstValue(type);
    if (connection && connection.getShadowState()?.type !== wanted.type) connection.setShadowState(wanted);
  }

  // --- Lines the app writes ---------------------------------------------------------------------------
  /** A pale line belongs to the user from the moment it is changed. */
  private takeOver(block: Blockly.Block | null): void {
    if (!block || !isData(block, AUTO)) return;
    block.data = `${OWN_PREFIX}${block.id.replace(/^auto:/, '')}`;
    block.setDeletable(true);
    (block as Blockly.BlockSvg).getSvgRoot().classList.remove('auto-block');
  }

  private section(type: (typeof SECTIONS)[number]): Blockly.BlockSvg | undefined {
    return this.workspace.getTopBlocks(false).find((block) => block.type === type);
  }

  private showAutoLines(auto: AutoLine[]): void {
    const show = (type: 'globals' | 'setup', lines: AutoLine[]) => {
      const section = this.section(type);
      if (!section) return;
      const content = contentOf(section);
      const old = content.filter((block) => isData(block, AUTO));
      const wanted = lines.map((line) => `auto:${line.key}`);
      const same =
        old.length === wanted.length &&
        content.slice(0, wanted.length).every((block, index) => block.id === wanted[index]) &&
        old.every((block, index) => block.tooltip === lines[index]!.text);
      if (same) return;
      for (const block of old) block.dispose(true);
      for (const line of [...lines].reverse()) {
        const shown = line.show ?? { type: type === 'setup' ? 'cpp_line' : 'cpp_global', fields: { CODE: line.text } };
        const block = Blockly.serialization.blocks.append(
          { ...shown, id: `auto:${line.key}`, data: AUTO },
          this.workspace,
          { recordUndo: false },
        ) as Blockly.BlockSvg;
        block.setTooltip(line.text);
        block.setDeletable(false);
        block.getSvgRoot().classList.add('auto-block');
        section.getInput('DO')!.connection!.connect(block.previousConnection!);
      }
    };
    const visible = this.view === 'all' ? auto : [];
    show(
      'globals',
      visible.filter((line) => line.place !== 'setup'),
    );
    show(
      'setup',
      visible.filter((line) => line.place === 'setup'),
    );
  }

  /** Keeps the sections from covering each other when one of them grows. */
  private placeSections(): void {
    this.workspace.getTopBlocks(false).forEach((block) => block.queueRender());
    Blockly.renderManagement.triggerQueuedRenders(this.workspace);
    let below: Blockly.utils.Rect | null = null;
    for (const type of SECTIONS) {
      const section = this.section(type);
      if (!section) continue;
      const box = section.getBoundingRectangle();
      if (below && box.left < below.right && box.right > below.left && box.top < below.bottom + AREA_GAP)
        section.moveBy(below.left - box.left, below.bottom + AREA_GAP - box.top);
      below = section.getBoundingRectangle();
    }
  }

  /** Example projects say nothing about places: their functions go below the program. */
  private placeFunctions(saved: SavedBlocks | null): void {
    const states =
      (saved?.blocks as { blocks?: { type: string; id?: string; x?: number }[] } | undefined)?.blocks ?? [];
    let above = this.section('loop');
    Events.disable();
    try {
      for (const { id, type, x } of states) {
        const block = type === 'function' && x === undefined && id ? this.workspace.getBlockById(id) : null;
        if (!block || !above) continue;
        const from = above.getBoundingRectangle();
        const now = block.getBoundingRectangle();
        block.moveBy(from.left - now.left, from.bottom + AREA_GAP - now.top);
        above = block;
      }
    } finally {
      Events.enable();
    }
  }

  // --- Used by the app -------------------------------------------------------------------------------
  setView(view: View): void {
    if (this.view === view) return;
    this.view = view;
    this.menuState = '';
    this.recompute();
    this.showStart();
  }

  /** Scrolls to the first section. */
  private showStart(): void {
    const first = SECTIONS.map((type) => this.section(type)).find((section) => section);
    if (!first) return;
    const { x, y } = first.getRelativeToSurfaceXY();
    const scale = this.workspace.getScale();
    this.workspace.scroll(20 - x * scale, 18 - y * scale);
  }

  setCircuit(circuit: Circuit): void {
    setEnvironment({ facts: circuitFacts(circuit) });
    this.parts = new Set(circuit.parts.map((part) => part.type));
    if (!this.workspace) return;
    for (const workspace of [this.workspace, this.menu.getWorkspace()]) {
      for (const block of workspace.getBlocksByType('pin')) {
        const field = block.getField('PIN');
        if (field instanceof PinField) field.forceRerender();
      }
    }
    this.recompute();
  }

  showMenu(choice: MenuChoice | null): void {
    this.choice = choice;
    this.menuState = '';
    this.refreshMenu();
  }
  /** Room above the blocks for the search. */
  setMenuHead(height: number): void {
    this.menu.setHead(height);
  }
  /** With little room the panel closes after a block was taken out. */
  setMenuCloses(closes: boolean): void {
    this.menu.autoClose = closes;
  }
  private refreshMenu(): void {
    if (this.workspace.isDragging()) return;
    if (!this.choice) {
      if (this.menu.isVisible()) this.menu.hide();
      this.workspace.getInjectionDiv().classList.remove('menu-scrolls');
      this.menuState = '';
      this.workspace.resize();
      this.pushBack();
      return;
    }
    const contents = menuFor(this.choice, this.view, this.workspace, this.parts);
    const state = JSON.stringify(contents);
    if (state === this.menuState) {
      if (!this.menu.isVisible()) {
        this.choice = null;
        this.events.onMenuClosed();
        this.pushBack();
      }
      return;
    }
    const sameGroup = this.menuState !== '';
    const scroll = this.menu.getWorkspace().scrollY;
    this.menuState = state;
    const before = this.menu.getWidth();
    this.menu.show(contents as unknown as Blockly.utils.toolbox.FlyoutItemInfoArray);
    if (sameGroup) this.menu.getWorkspace().scroll(this.menu.getWorkspace().scrollX, scroll);
    else this.menu.scrollToStart();
    this.workspace.resize();
    if (!sameGroup) this.pushAside(before);
  }
  /** Moves the program out from under the panel: blocks cannot be put where the panel lies. */
  private pushAside(widthBefore: number): void {
    const width = this.menu.getWidth();
    const scale = this.workspace.getScale();
    const origin = this.workspace.getOriginOffsetInPixels();
    const height = this.workspace.getInjectionDiv().clientHeight;
    const covered = this.workspace
      .getTopBlocks(false)
      .map((block) => block.getBoundingRectangle())
      .filter(
        (box) =>
          origin.x + box.left * scale < width &&
          origin.x + box.right * scale > widthBefore &&
          origin.y + box.bottom * scale > 0 &&
          origin.y + box.top * scale < height,
      );
    if (covered.length === 0) return;
    const by = width + 20 - origin.x - Math.min(...covered.map((box) => box.left)) * scale;
    const earlier = this.pushed && Math.abs(this.pushed.at - this.workspace.scrollX) < 1 ? this.pushed.by : 0;
    this.workspace.scroll(this.workspace.scrollX + by, this.workspace.scrollY);
    this.pushed = { by: by + earlier, at: this.workspace.scrollX };
  }
  /** The program goes back when the panel closes, unless the user has moved it. */
  private pushBack(): void {
    if (this.pushed && Math.abs(this.pushed.at - this.workspace.scrollX) < 1)
      this.workspace.scroll(this.workspace.scrollX - this.pushed.by, this.workspace.scrollY);
    this.pushed = null;
  }

  undo(): void {
    this.workspace.undo(false);
  }
  redo(): void {
    this.workspace.undo(true);
  }
  zoomTo(scale: number): void {
    this.workspace.setScale(scale);
  }
  fit(): void {
    this.workspace.zoomToFit();
    if (this.workspace.getScale() > 1) this.workspace.setScale(1);
    this.workspace.scrollCenter();
  }

  /** Coloured lines around blocks; blocks that are not listed lose theirs. */
  setRings(rings: ReadonlyMap<string, Ring>): void {
    for (const id of this.rings.keys()) if (!rings.has(id)) this.ringOf(id, null);
    for (const [id, ring] of rings) this.ringOf(id, ring);
    this.rings = new Map(rings);
  }
  private ringOf(id: string, ring: Ring | null): void {
    const block = this.workspace.getBlockById(id);
    (block?.pathObject as PathObject | undefined)?.setRing(ring);
  }
  /** Brings a block into view and selects it. */
  reveal(id: string, select = true): void {
    const block = this.workspace.getBlockById(id);
    if (!block) return;
    const shown = block.isShadow() ? block.getParent()! : block;
    // A block that can already be seen stays where it is.
    const view = this.workspace.getMetricsManager().getViewMetrics(true);
    const box = shown.getBoundingRectangleWithoutChildren();
    const inView =
      box.top >= view.top &&
      box.bottom <= view.top + view.height &&
      box.left >= view.left &&
      box.left + 200 <= view.left + view.width;
    if (!inView) this.workspace.centerOnBlock(shown.id);
    if (select) Blockly.common.setSelected(shown);
  }

  createVariable({ name, type, value }: NewVariable): void {
    const start = firstValue(type);
    const field = { number: 'NUM', text: 'TEXT', bool: 'VALUE' }[start.type]!;
    const input = this.section('globals')?.getInput('DO')?.connection;
    if (!input) return;
    this.asOneStep(null, () => {
      const block = Blockly.serialization.blocks.append(
        {
          type: 'var_create',
          data: MADE,
          fields: { TYPE: type, NAME: name },
          inputs: { VALUE: { shadow: { type: start.type, fields: { [field]: value } } } },
        },
        this.workspace,
        { recordUndo: true },
      );
      let last = input;
      while (last.targetBlock()?.nextConnection) last = last.targetBlock()!.nextConnection as typeof last;
      last.connect(block.previousConnection!);
    });
  }

  createFunction(name: string, state: FunctionState): void {
    const area = this.workspace.getMetricsManager().getViewMetrics(true);
    this.asOneStep(null, () => {
      Blockly.serialization.blocks.append(
        {
          type: 'function',
          fields: { NAME: name },
          extraState: state as unknown as BlockState,
          x: area.left + area.width * 0.45,
          y: area.top + 40,
        },
        this.workspace,
        { recordUndo: true },
      );
    });
  }

  changeFunction(block: Blockly.Block, name: string, state: FunctionState): void {
    const oldName = String(block.getFieldValue('NAME'));
    const before = functionState(block);
    this.asOneStep(null, () => {
      const calls = usesOf(declarationsOf(block)[0]!);
      before.params.forEach((param, index) => {
        const after = state.params[index];
        if (!after || after.name === param.name || before.params.length !== state.params.length) return;
        const declaration: Declaration = { ...param, kind: 'variable', block };
        for (const use of usesOf(declaration)) use.block.setFieldValue(after.name, use.field);
      });
      changeState(block as AppBlock, state as unknown as BlockState);
      block.setFieldValue(name, 'NAME');
      for (const { block: call } of calls) {
        if (call.type === 'call' || call.type === 'call_value')
          changeState(call as AppBlock, state as unknown as BlockState);
        if (oldName !== name && call.getField('NAME')) call.setFieldValue(name, 'NAME');
      }
    });
  }

  /** Every name the program has. */
  names(): string[] {
    return allDeclarations(this.workspace).map((item) => item.name);
  }
  /** The declaration behind a name, as seen from the whole program. */
  find(name: string): Declaration | undefined {
    return allDeclarations(this.workspace).find((item) => item.name === name && item.kind !== 'type');
  }
  uses(declaration: Declaration): Blockly.Block[] {
    return [...new Set(usesOf(declaration).map((use) => use.block))];
  }
  changeVariable(declaration: Declaration, name: string, type: string): void {
    this.asOneStep(null, () => {
      declaration.block.setFieldValue(name, 'NAME');
      if (declaration.block.getField('TYPE')) declaration.block.setFieldValue(type, 'TYPE');
    });
  }
  /** Removes a variable or function together with the blocks that use it. */
  remove(declaration: Declaration): void {
    this.asOneStep(null, () => {
      for (const block of this.uses(declaration)) if (!block.isDisposed()) block.dispose(true);
      declaration.block.dispose(true);
    });
  }

  // --- Right-click menu --------------------------------------------------------------------------------
  private registerMenu(): void {
    const { registry } = Blockly.ContextMenuRegistry;
    registry.reset();
    const t = environment().t;
    let weight = 0;
    const add = (
      id: string,
      text: () => string,
      show: (block: AppBlock & Blockly.BlockSvg) => boolean,
      run: (block: AppBlock & Blockly.BlockSvg) => void,
    ) =>
      registry.register({
        id,
        weight: weight++,
        scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK,
        displayText: text,
        preconditionFn: ({ block }) => {
          const real = block?.isShadow() ? block.getParent() : block;
          return real && show(real as AppBlock & Blockly.BlockSvg) ? 'enabled' : 'hidden';
        },
        callback: ({ block }) => run((block!.isShadow() ? block!.getParent() : block) as AppBlock & Blockly.BlockSvg),
      });
    const placed = (block: Blockly.BlockSvg) => !block.isInFlyout && !isData(block, AUTO);
    const nameOf = (block: Blockly.Block) => String(block.getFieldValue('NAME') ?? '');
    const isVariable = (block: Blockly.BlockSvg) =>
      placed(block) && block.type.startsWith('var_') && this.find(nameOf(block))?.block.type === 'var_create';
    const branches = (block: AppBlock) => block.state as { more: number; other: boolean; cases: number };

    add(
      'help',
      () => t('common.whatIsThis'),
      () => true,
      (block) => this.events.help(block.type, partOfBlock(block)),
    );
    add(
      'addBranch',
      () => t('code.addBranch'),
      (block) => placed(block) && block.type === 'if',
      (block) => changeState(block, { ...block.state, more: branches(block).more + 1 }),
    );
    add(
      'addElse',
      () => t('code.addElse'),
      (block) => placed(block) && block.type === 'if' && !branches(block).other,
      (block) => changeState(block, { ...block.state, other: true }),
    );
    add(
      'addCase',
      () => t('code.addCase'),
      (block) => placed(block) && block.type === 'switch',
      (block) => changeState(block, { cases: branches(block).cases + 1 }),
    );
    add(
      'removeBranch',
      () => t('code.removeBranch'),
      (block) => {
        const { more, other, cases } = branches(block);
        return placed(block) && (block.type === 'if' ? more > 0 || other : block.type === 'switch' && cases > 1);
      },
      (block) => {
        const { more, other, cases } = branches(block);
        if (block.type === 'switch') changeState(block, { cases: cases - 1 });
        else changeState(block, other ? { more, other: false } : { more: more - 1, other });
      },
    );
    add(
      'editFunction',
      () => t('code.editFunction'),
      (block) => placed(block) && ['function', 'call', 'call_value'].includes(block.type),
      (block) => environment().editFunction(block),
    );
    add(
      'editVariable',
      () => t('code.editVariable'),
      (block) => isVariable(block) || (block.isInFlyout && block.type === 'var_get'),
      (block) => this.events.editVariable(nameOf(block)),
    );
    add(
      'duplicate',
      () => t('code.duplicate'),
      (block) => placed(block) && block.isDuplicatable() && block.type !== 'function',
      (block) => {
        const data = block.toCopyData();
        if (data) Blockly.clipboard.paste(data, this.workspace);
      },
    );
    add(
      'delete',
      () => t('common.delete'),
      (block) => placed(block) && block.isDeletable(),
      (block) => this.asOneStep(null, () => block.dispose(true, true)),
    );
  }
}

/** First value that suits a type. */
export function firstValue(type: string): ShadowSpec & { fields: Record<string, string | number> } {
  if (type === 'String') return { type: 'text', fields: { TEXT: '' } };
  if (type === 'bool') return { type: 'bool', fields: { VALUE: 'false' } };
  return { type: 'number', fields: { NUM: 0 } };
}
