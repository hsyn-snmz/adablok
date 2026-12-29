import { functionState, kindOfType, type FunctionState } from '../declarations';
import { functionHead } from '../generator/program';
import { P, type StatementWriter } from '../generator/writer';
import type { BlockDef } from '../types';
import { anyValue, body } from './args';

const call = (g: StatementWriter): string => {
  const { params } = functionState(g.block);
  return `${g.name('NAME')}(${params.map((_, index) => g.value(`ARG${index}`)).join(', ')})`;
};
const shared = {
  group: 'functions',
  menu: false,
  defaultState: { returns: 'void', params: [] },
  args: { NAME: { kind: 'label' }, 'ARG#': anyValue(0) },
  layout: (state) => [
    { key: 'text' },
    ...(state as unknown as FunctionState).params.map((_, index) => ({ key: 'arg', index })),
  ],
} satisfies Partial<BlockDef>;

const homeFunction = (g: StatementWriter) => {
  const root = g.block.getRootBlock();
  return root.type === 'function' ? functionState(root) : null;
};

export const functionBlocks: BlockDef[] = [
  {
    ...shared,
    id: 'function',
    basic: true,
    shape: 'function',
    args: { NAME: { kind: 'label' }, 'PARAM#': { kind: 'label' }, DO: body },
    layout: (state) => [
      { key: 'text' },
      ...(state as unknown as FunctionState).params.map((_, index) => ({ key: 'param', index })),
      { key: 'body' },
    ],
    code: (g) => {
      g.line(`${functionHead(g.block)} {`);
      g.body('DO');
      g.line('}');
    },
  },
  { ...shared, id: 'call', icon: 'play', basic: true, shape: 'command', code: (g) => g.line(`${call(g)};`) },
  {
    ...shared,
    id: 'call_value',
    shape: 'value',
    gives: (block) => kindOfType(functionState(block).returns),
    code: (g) => {
      if (functionState(g.block).returns === 'void') g.problem('value');
      return [call(g), P.postfix];
    },
  },
  {
    id: 'return_value',
    group: 'functions',
    shape: 'command',
    last: true,
    args: { VALUE: anyValue(0) },
    code: (g) => {
      const home = homeFunction(g);
      if (!home || home.returns === 'void') g.problem('place');
      g.line(`return ${g.value('VALUE')};`);
    },
  },
  {
    id: 'return',
    group: 'functions',
    shape: 'command',
    last: true,
    code: (g) => {
      const home = homeFunction(g);
      if (home && home.returns !== 'void') g.problem('place');
      g.line('return;');
    },
  },
];
