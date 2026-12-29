import { inGroup, keeps, readsPin } from '../conditions';
import type { Node } from '../program';
import type { Situation, TaskDef } from '../types';
import { follows } from '../watch';

const sensors = ({ wiring }: Situation) => wiring.modules('soil', { vcc: 'power', gnd: 'ground', ao: 'analog' });
const screens = ({ wiring }: Situation) =>
  wiring.modules('lcd', { vcc: 'power', gnd: 'ground', sda: 'sda', scl: 'scl' });
const readsSoil = (situation: Situation) =>
  readsPin(
    situation,
    ['soil_read', 'analog_read'],
    sensors(situation).map((sensor) => sensor.pins['ao']!),
  );

/** Whether a value comes from the sensor and was divided on the way, in one block or step by step in a variable. */
function isPercent(situation: Situation, value: Node): boolean {
  const { program } = situation;
  const divided = new Set(
    program.running
      .filter((node) => node.type === 'var_change' && node.fields['OP'] === '/=')
      .map((node) => node.fields['NAME']),
  );
  return (
    program.reads(value, readsSoil(situation)) &&
    program.reads(
      value,
      ({ type, fields }) =>
        type === 'map' ||
        (type === 'arithmetic' && fields['OP'] === '/') ||
        (type === 'var_get' && divided.has(fields['NAME'])),
    )
  );
}

export const percent = {
  id: 'percent',
  steps: [
    { kind: 'circuit', show: { parts: ['soil'] }, done: (situation) => sensors(situation).length > 0 },
    { kind: 'circuit', show: { parts: ['lcd'] }, done: (situation) => screens(situation).length > 0 },
    inGroup('variables', (situation) => keeps(situation, readsSoil(situation))),
    inGroup('math', (situation) =>
      situation.program.running.some(
        (node) =>
          isPercent(situation, node) ||
          (node.type === 'var_change' &&
            node.fields['OP'] === '/=' &&
            isPercent(situation, { ...node, type: 'var_get', inputs: {} })),
      ),
    ),
    inGroup('parts', (situation) =>
      situation.program.running.some(
        (node) =>
          node.type === 'lcd_print' && (node.inputs['VALUE'] ?? []).some((value) => isPercent(situation, value)),
      ),
    ),
    {
      kind: 'result',
      show: { control: 'soil' },
      watch: (situation) =>
        follows(
          sensors(situation).map((item) => item.id),
          'moisture',
          screens(situation).map((item) => item.id),
        ),
    },
  ],
} as const satisfies TaskDef;
