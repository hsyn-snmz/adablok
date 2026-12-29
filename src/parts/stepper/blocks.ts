import { choices, num } from '@blocks/definitions/args';
import { P, type StatementWriter } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';

const DIRECTION = choices('scroll', 'Right', 'Left');

function prepare(g: StatementWriter): void {
  const { program } = g;
  // The coils follow each other in the order 1, 2, 3, 4; the library wants the opposite ones side by side.
  const pins = ['in1', 'in3', 'in2', 'in4'].map((leg) => program.circuit.pinOf(`stepper.${leg}`));
  const wired = pins.every((pin) => pin !== undefined);
  if (!wired) g.problem('wires');
  program.include('Stepper.h');
  program.need({
    key: 'object stepper',
    text: `Stepper stepper(2048, ${wired ? pins.join(', ') : '?'});`,
    place: 'object',
  });
  program.need({ key: 'speed stepper', text: 'stepper.setSpeed(10);', place: 'setup' });
}

export const blocks: BlockDef[] = [
  {
    id: 'stepper_turn',
    group: 'parts',
    shape: 'command',
    args: { DEGREES: num(90), DIRECTION },
    code: (g) => {
      prepare(g);
      // 2048 steps are one turn. The L keeps the product from overflowing.
      const turn = g.field('DIRECTION') === 'Left' ? '-2048L' : '2048L';
      g.line(`stepper.step(${g.value('DEGREES', P.multiply)} * ${turn} / 360);`);
    },
  },
  {
    id: 'stepper_steps',
    group: 'parts',
    shape: 'command',
    args: { STEPS: num(512), DIRECTION },
    code: (g) => {
      prepare(g);
      if (g.field('DIRECTION') !== 'Left') return g.line(`stepper.step(${g.value('STEPS')});`);
      const steps = g.value('STEPS', P.unary);
      g.line(`stepper.step(-${steps.startsWith('-') ? `(${steps})` : steps});`);
    },
  },
  {
    id: 'stepper_speed',
    group: 'parts',
    shape: 'command',
    args: { SPEED: num(10) },
    code: (g) => {
      prepare(g);
      g.line(`stepper.setSpeed(${g.value('SPEED')});`);
    },
  },
];
