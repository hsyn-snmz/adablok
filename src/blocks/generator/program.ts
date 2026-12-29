import type { Block, Workspace } from 'blockly/core';
import type { CircuitFacts } from '@shared/circuit/facts';
import { allDeclarations, functionState } from '../declarations';
import { definition, PART_BLOCKS } from '../definitions';
import {
  StatementWriter,
  type CodeLine,
  type CodeProblem,
  type Expression,
  type PinAction,
  type ProblemKind,
} from './writer';

/** A line that the app writes because the blocks need it. */
export interface AutoLine {
  /** Stays the same while the line means the same, so the user can take it over. */
  key: string;
  text: string;
  place: 'include' | 'object' | 'setup';
  /** Block that shows this line; without it a C++ block does. */
  show?: { type: string; fields?: Record<string, string>; inputs?: Record<string, ShownInput> };
}
export interface ShownInput {
  shadow: { type: string; fields: Record<string, string | number>; extraState?: Record<string, unknown> };
}

export interface GeneratedCode {
  lines: CodeLine[];
  /** The finished sketch. */
  text: string;
  problems: CodeProblem[];
  auto: AutoLine[];
  /** What the program does with each pin. */
  pins: PinReport[];
  /** Libraries by the name of their header. */
  headers: string[];
  /** Blocks that do something, so the simulation can show which one runs. */
  commands: string[];
  /** Parts whose own blocks are used, with the first block of each. */
  parts: { type: string; block: string }[];
  /** Global variables, in the order of the program. */
  variables: { name: string; type: string; list: boolean }[];
}
export interface PinReport {
  pin: string;
  actions: Partial<Record<PinAction, string[]>>;
  /** Blocks that read the pin only to shuffle the random numbers; for them it should be empty. */
  noise?: string[];
  /** Own `pinMode` lines of the user for this pin. */
  modes: { mode: string; block: string }[];
}

const COUNTERS = ['i', 'j', 'k', 'm', 'n', 'p', 'q'];

/** Blocks whose line the user has taken over from the app carry this in `data`. */
export const OWN_PREFIX = 'own:';
export const AUTO = 'auto';
export const MADE = 'made';

/** Collects what the blocks need while they write their lines. */
export class Program {
  readonly problems: CodeProblem[] = [];
  readonly pins = new Map<string, PinReport>();
  readonly computed: { code: string; use: PinAction; block: string }[] = [];
  readonly computedModes = new Set<string>();
  readonly headers = new Set<string>();
  private readonly automatic = new Map<string, AutoLine>();
  private readonly helpers = new Map<string, string>();
  private readonly names: Set<string>;
  private depth = 0;

  constructor(
    workspace: Workspace,
    readonly circuit: CircuitFacts,
  ) {
    this.names = new Set(allDeclarations(workspace).map((item) => item.name));
  }

  private report(pin: string): PinReport {
    let report = this.pins.get(pin);
    if (!report) this.pins.set(pin, (report = { pin, actions: {}, modes: [] }));
    return report;
  }
  usePin(pin: string, use: PinAction, block: string): void {
    (this.report(pin).actions[use] ??= []).push(block);
  }
  useNoise(pin: string, block: string): void {
    (this.report(pin).noise ??= []).push(block);
  }
  useComputedPin(code: string, use: PinAction, block: string): void {
    if (code !== '?') this.computed.push({ code, use, block });
  }
  setMode(pin: string, mode: string, block: string): void {
    this.report(pin).modes.push({ mode, block });
  }

  /** A library, an object or a line in `setup`. The same key is written once. */
  need(line: AutoLine): void {
    if (!this.automatic.has(line.key)) this.automatic.set(line.key, line);
  }
  /** Data at the very top. Another content under the same name gets a letter: `picture`, `pictureB`. */
  data(name: string, type: string, content: string): string {
    for (let letter = 65; ; letter++) {
      const free = letter === 65 ? name : name + String.fromCharCode(letter);
      const text = `${type} ${free}[] = {${content}};`;
      const known = this.automatic.get(`data ${free}`);
      if (known && known.text !== text) continue;
      this.need({ key: `data ${free}`, text, place: 'object' });
      return free;
    }
  }
  include(header: string): void {
    this.headers.add(header);
    this.need({
      key: `include ${header}`,
      text: `#include <${header}>`,
      place: 'include',
      show: { type: 'include', fields: { LIB: header } },
    });
  }
  /** A short function that a block calls. */
  helper(name: string, code: string): void {
    this.helpers.set(name, code);
  }

  /** Name for the counter of a loop that has none of its own. */
  counter<T>(run: (name: string) => T): T {
    const free = COUNTERS.filter((name) => !this.names.has(name));
    const name = free[this.depth] ?? `count${this.depth + 1}`;
    this.depth++;
    try {
      return run(name);
    } finally {
      this.depth--;
    }
  }

  autoLines(): AutoLine[] {
    const modes: AutoLine[] = [];
    const order = (pin: string) => (pin.startsWith('A') ? 100 : 0) + Number(pin.replace('A', ''));
    const reports = [...this.pins.values()].sort(
      (a, b) =>
        Number(!a.actions.write) - Number(!b.actions.write) || order(a.pin) - order(b.pin) || (a.pin < b.pin ? -1 : 1),
    );
    for (const { pin, actions, modes: own } of reports) {
      if (own.length > 0 || (!actions.write && !actions.read)) continue;
      if (actions.write && actions.read) {
        this.problems.push({ kind: 'pinConflict', block: actions.read[0]!, detail: pin });
        continue;
      }
      const mode = actions.write ? 'OUTPUT' : this.circuit.needsPullUp(pin) ? 'INPUT_PULLUP' : 'INPUT';
      modes.push({
        key: `pinMode ${pin}`,
        text: `pinMode(${pin}, ${mode});`,
        place: 'setup',
        show: {
          type: 'pin_mode',
          fields: { MODE: mode },
          inputs: { PIN: { shadow: { type: 'pin', fields: { PIN: pin }, extraState: { use: 'any' } } } },
        },
      });
    }
    for (const { code, use, block } of this.computed) {
      if ((use === 'write' || use === 'read') && !this.computedModes.has(code))
        this.problems.push({ kind: 'pinComputed', block, detail: code });
    }
    return [...modes, ...this.automatic.values()];
  }

  helperLines(): string[][] {
    return [...this.helpers.values()].map((code) => code.trim().split('\n'));
  }
}

const isGlobal = (block: Block): boolean => block.getRootBlock().type === 'globals';
const isAuto = (block: Block): boolean => block.data === AUTO;

/** Writes the sketch. The same blocks and circuit always give the same text. */
export function generate(workspace: Workspace, circuit: CircuitFacts): GeneratedCode {
  const program = new Program(workspace, circuit);

  const express = (block: Block): Expression => {
    const writer = new StatementWriter(block, program, write, express);
    const result = definition(block.type)?.code(writer);
    if (!result) throw new Error(`${block.type} is not a value`);
    return result;
  };
  const write = (first: Block): CodeLine[] => {
    const lines: CodeLine[] = [];
    for (let block: Block | null = first; block; block = block.getNextBlock()) {
      if (isAuto(block)) continue;
      const writer = new StatementWriter(block, program, write, express);
      definition(block.type)?.code(writer);
      lines.push(...(block.data === MADE ? writer.lines.map((line) => ({ ...line, auto: true })) : writer.lines));
    }
    return lines;
  };
  const section = (type: string): { block: Block | null; lines: CodeLine[] } => {
    const block = workspace.getTopBlocks(false).find((top) => top.type === type) ?? null;
    const first = block?.getInputTargetBlock('DO');
    return { block, lines: first ? write(first) : [] };
  };

  const globals = section('globals');
  const setup = section('setup');
  const loop = section('loop');
  const functions = workspace
    .getTopBlocks(true)
    .filter((block) => block.type === 'function')
    .map((block) => ({ block, lines: write(block) }));

  const owned = new Set(
    workspace
      .getAllBlocks(false)
      .filter((block) => block.data?.startsWith(OWN_PREFIX))
      .map((block) => block.data!.slice(OWN_PREFIX.length)),
  );
  const auto = program.autoLines().filter((line) => !owned.has(line.key));
  const own = (text: string): CodeLine => ({ text, block: null, auto: true });
  const written = new Set(globals.lines.map((line) => line.text));
  const automatic = (place: AutoLine['place']) =>
    auto.filter((line) => line.place === place && !written.has(line.text)).map((line) => own(line.text));

  const defines = globals.lines.filter((line) => line.text.startsWith('#define '));
  const includes = globals.lines.filter((line) => line.text.startsWith('#include '));
  const others = globals.lines.filter((line) => !defines.includes(line) && !includes.includes(line));
  const indent = (line: CodeLine): CodeLine => ({ ...line, text: `  ${line.text}` });

  const setupAuto = automatic('setup').map(indent);
  const setupOwn = setup.lines.map(indent);
  const frame = (block: Block | null, name: string, lines: CodeLine[], byApp: boolean): CodeLine[] => [
    { text: `void ${name}() {`, block: block?.id ?? null, ...(byApp ? { auto: true } : {}) },
    ...lines,
    { text: '}', block: block?.id ?? null, ...(byApp ? { auto: true } : {}) },
  ];

  const sections: CodeLine[][] = [
    defines,
    [...automatic('include'), ...includes],
    automatic('object'),
    others,
    functions.map(({ block }) => own(`${functionHead(block)};`)),
    ...program.helperLines().map((lines) => lines.map(own)),
    frame(setup.block, 'setup', [...setupAuto, ...setupOwn], setupOwn.length === 0),
    frame(loop.block, 'loop', loop.lines.map(indent), false),
    ...functions.map(({ lines }) => lines),
  ].filter((lines) => lines.length > 0);

  const lines = sections.flatMap((part, index) => (index === 0 ? part : [{ text: '', block: null }, ...part]));
  return {
    lines,
    text: `${lines.map((line) => line.text.trimEnd()).join('\n')}\n`,
    problems: uniqueProblems(program.problems),
    auto,
    pins: [...program.pins.values()],
    headers: [...new Set([...program.headers, ...includes.map((line) => /<(.+)>/.exec(line.text)?.[1] ?? '')])].filter(
      (header) => header !== '',
    ),
    commands: workspace
      .getAllBlocks(false)
      .filter((block) => definition(block.type)?.shape === 'command')
      .map((block) => block.id),
    parts: usedParts(workspace),
    variables: allDeclarations(workspace)
      .filter(({ kind, block }) => ['variable', 'array', 'table'].includes(kind) && isGlobal(block))
      .map(({ name, type, kind }) => ({ name, type: type ?? '', list: kind !== 'variable' })),
  };
}

function usedParts(workspace: Workspace): GeneratedCode['parts'] {
  const found = new Map<string, string>();
  for (const block of workspace.getAllBlocks(false)) {
    for (const [type, blocks] of PART_BLOCKS)
      if (!found.has(type) && blocks.some((def) => def.id === block.type)) found.set(type, block.id);
  }
  return [...found].map(([type, block]) => ({ type, block }));
}

export function functionHead(block: Block): string {
  const { returns, params } = functionState(block);
  const list = params.map((param) => `${param.type} ${param.name}`).join(', ');
  return `${returns} ${String(block.getFieldValue('NAME'))}(${list})`;
}

/** One message per block and kind is enough. */
function uniqueProblems(problems: CodeProblem[]): CodeProblem[] {
  const seen = new Set<`${ProblemKind} ${string}`>();
  return problems.filter(({ kind, block }) => {
    if (seen.has(`${kind} ${block}`)) return false;
    seen.add(`${kind} ${block}`);
    return true;
  });
}
