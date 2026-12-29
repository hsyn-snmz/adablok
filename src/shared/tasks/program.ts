/** The program of a project as a plain tree, read from the saved blocks. */
export interface Node {
  type: string;
  id: string;
  fields: Record<string, unknown>;
  inputs: Record<string, Node[]>;
  /** What a block with a changing shape saves, for example the `else` of an `if`. */
  state: Record<string, unknown>;
}

interface SavedBlock {
  type: string;
  id?: string;
  fields?: Record<string, unknown>;
  inputs?: Record<string, { block?: SavedBlock; shadow?: SavedBlock }>;
  next?: { block?: SavedBlock };
  extraState?: Record<string, unknown>;
}

function read(saved: SavedBlock): Node {
  const inputs: Record<string, Node[]> = {};
  for (const [name, { block, shadow }] of Object.entries(saved.inputs ?? {})) {
    const first = block ?? shadow;
    if (first) inputs[name] = chain(first);
  }
  return { type: saved.type, id: saved.id ?? '', fields: saved.fields ?? {}, inputs, state: saved.extraState ?? {} };
}
function chain(first: SavedBlock): Node[] {
  const nodes: Node[] = [];
  for (let block: SavedBlock | undefined = first; block; block = block.next?.block) nodes.push(read(block));
  return nodes;
}

/** What the program does, one after the other. An unknown value is undefined. */
export type Act =
  | { kind: 'write'; pin: string | undefined; level: number | undefined }
  | { kind: 'wait'; ms: number | undefined }
  | { kind: 'tone'; note: string | undefined; ms?: number | undefined }
  | { kind: 'quiet' };

const MOST_TURNS = 20;
const MOST_ACTS = 5000;

export class TaskProgram {
  private readonly roots: Node[];
  private readonly named: Map<string, Node>;
  /** Every block that belongs to the program; loose blocks do not. */
  readonly nodes: Node[];
  /** Blocks that really run, with the ones of called functions. A block appears once per call. */
  readonly running: Node[];
  readonly loop: Node[];

  constructor(saved: Record<string, unknown> | null) {
    const state = saved as { blocks?: { blocks?: SavedBlock[] } } | null;
    const all = (state?.blocks?.blocks ?? []).map(read);
    this.roots = all.filter(({ type }) => ['globals', 'setup', 'loop', 'function'].includes(type));
    this.named = new Map(
      this.roots.filter(({ type }) => type === 'function').map((node) => [String(node.fields['NAME']), node]),
    );
    this.nodes = this.roots.flatMap((node) => inside(node));
    const bodyOf = (type: string) => this.roots.find((node) => node.type === type)?.inputs['DO'] ?? [];
    this.loop = bodyOf('loop');
    this.running = [...bodyOf('setup'), ...this.loop].flatMap((node) => this.reached(node, []));
  }

  private reached(node: Node, calls: string[]): Node[] {
    const name = String(node.fields['NAME']);
    const called = node.type.startsWith('call') && !calls.includes(name) ? this.named.get(name) : undefined;
    const children = [...Object.values(node.inputs).flat(), ...(called?.inputs['DO'] ?? [])];
    return [node, ...children.flatMap((child) => this.reached(child, called ? [...calls, name] : calls))];
  }

  /** The blocks of every function. */
  get functions(): Node[][] {
    return [...this.named.values()].map((node) => (node.inputs['DO'] ?? []).flatMap(inside));
  }
  /** The blocks of a function that is called. */
  functionOf(call: Node): Node[] {
    return this.named.get(String(call.fields['NAME']))?.inputs['DO']?.flatMap(inside) ?? [];
  }

  /** A value that is already known without running: a number, a level, a pin or a variable that never changes. */
  valueOf(node: Node | undefined, seen: string[] = []): string | number | undefined {
    if (!node) return undefined;
    const field = (name: string) => node.fields[name];
    if (node.type === 'number') return Number(field('NUM'));
    if (node.type === 'pin') return String(field('PIN') ?? '');
    if (node.type === 'note') return String(field('NOTE') ?? '');
    if (node.type === 'level') return field('LEVEL') === 'HIGH' ? 1 : 0;
    if (node.type === 'bool') return String(field('VALUE')).toLowerCase() === 'true' ? 1 : 0;
    if (node.type !== 'var_get') return undefined;
    const name = String(field('NAME'));
    if (seen.includes(name)) return undefined;
    const named = this.nodes.filter((item) => item.fields['NAME'] === name && item.type !== 'var_get');
    if (named.length !== 1 || !['var_create', 'define'].includes(named[0]!.type)) return undefined;
    return this.valueOf(named[0]!.inputs['VALUE']?.[0], [...seen, name]);
  }
  pinOf(node: Node, input = 'PIN'): string | undefined {
    const value = this.valueOf(node.inputs[input]?.[0]);
    return value === undefined ? undefined : String(value);
  }

  /** Whether a value depends on a block, directly or through variables. */
  reads(node: Node, wanted: (node: Node) => boolean, seen: string[] = []): boolean {
    return inside(node).some((item) => {
      if (wanted(item)) return true;
      if (item.type !== 'var_get') return false;
      const name = String(item.fields['NAME']);
      if (seen.includes(name)) return false;
      return this.nodes
        .filter(
          (other) => ['var_set', 'var_create', 'var_change'].includes(other.type) && other.fields['NAME'] === name,
        )
        .some((other) => (other.inputs['VALUE'] ?? []).some((value) => this.reads(value, wanted, [...seen, name])));
    });
  }

  /** The loop as a list of acts. Repeats and called functions are written out, every branch counts once. */
  acts(from: Node[] = this.loop): Act[] {
    const acts: Act[] = [];
    const walk = (nodes: Node[], calls: string[]): void => {
      for (const node of nodes) {
        if (acts.length > MOST_ACTS) return;
        const value = (name: string) => this.valueOf(node.inputs[name]?.[0]);
        const number = (name: string) => {
          const found = value(name);
          return found === undefined ? undefined : Number(found);
        };
        const note = () => {
          const found = value('NOTE');
          return found === undefined ? undefined : String(found);
        };
        if (node.type === 'digital_write') acts.push({ kind: 'write', pin: this.pinOf(node), level: number('VALUE') });
        else if (node.type === 'analog_write') {
          const power = number('VALUE');
          acts.push({ kind: 'write', pin: this.pinOf(node), level: power && Math.min(1, power / 255) });
        } else if (node.type === 'delay') {
          const time = number('TIME');
          acts.push({ kind: 'wait', ms: time === undefined ? time : time * (node.fields['UNIT'] === 's' ? 1000 : 1) });
        } else if (node.type === 'tone') acts.push({ kind: 'tone', note: note() });
        else if (node.type === 'tone_for') acts.push({ kind: 'tone', note: note(), ms: number('TIME') });
        else if (node.type === 'tone_beat') {
          const beat = Number(node.fields['BEAT']);
          acts.push({ kind: 'tone', note: note(), ms: beat * 0.9 }, { kind: 'wait', ms: beat });
        } else if (node.type === 'no_tone') acts.push({ kind: 'quiet' });
        else if (node.type === 'call') {
          const name = String(node.fields['NAME']);
          if (!calls.includes(name)) walk(this.named.get(name)?.inputs['DO'] ?? [], [...calls, name]);
        } else {
          const turns = node.type === 'repeat' ? Math.min(MOST_TURNS, number('TIMES') ?? 1) : 1;
          const bodies = Object.entries(node.inputs).filter(([name]) => /^(DO\d*|ELSE)$/.test(name));
          for (let turn = 0; turn < turns; turn++) for (const [, body] of bodies) walk(body, calls);
        }
      }
    };
    walk(from, []);
    return acts;
  }
}

/** A block and everything in it. */
export const inside = (node: Node): Node[] => [node, ...Object.values(node.inputs).flat().flatMap(inside)];
export const isLoop = ({ type }: Node): boolean =>
  ['repeat', 'count', 'while', 'repeat_until', 'do_while'].includes(type);
