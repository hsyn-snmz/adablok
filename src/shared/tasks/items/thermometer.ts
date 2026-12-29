import { inGroup } from '../conditions';
import type { Situation, TaskDef } from '../types';
import { climate } from '../watch';

const PAUSE = 2000;
const sensors = ({ wiring }: Situation) => wiring.modules('dht11', { vcc: 'power', gnd: 'ground', data: 'pin' });
const screens = ({ wiring }: Situation) =>
  wiring.modules('lcd', { vcc: 'power', gnd: 'ground', sda: 'sda', scl: 'scl' });

/** Rows of the display on which a reading is written. */
const rowsWith = (situation: Situation, what: string): Set<string> => {
  const { program } = situation;
  const pins = sensors(situation).map((sensor) => sensor.pins['data']);
  const prints = program.running.filter(
    (node) =>
      node.type === 'lcd_print' &&
      (node.inputs['VALUE'] ?? []).some((value) =>
        program.reads(value, (item) => {
          if (item.type !== 'dht_read' || item.fields['WHAT'] !== what) return false;
          const pin = program.pinOf(item);
          return pin === undefined || pins.includes(pin);
        }),
      ),
  );
  return new Set(prints.map((node) => String(node.fields['ROW'])));
};

export const thermometer = {
  id: 'thermometer',
  steps: [
    { kind: 'circuit', show: { parts: ['dht11'] }, done: (situation) => sensors(situation).length > 0 },
    { kind: 'circuit', show: { parts: ['lcd'] }, done: (situation) => screens(situation).length > 0 },
    inGroup('parts', (situation) => rowsWith(situation, 'readTemperature').size > 0),
    inGroup('parts', (situation) => {
      const temperature = rowsWith(situation, 'readTemperature');
      return [...rowsWith(situation, 'readHumidity')].some((row) => !temperature.has(row) || temperature.size > 1);
    }),
    inGroup('time', ({ program }) => {
      const waits = program.acts().flatMap((act) => (act.kind === 'wait' ? [act.ms ?? PAUSE] : []));
      return waits.reduce((sum, ms) => sum + ms, 0) >= PAUSE;
    }),
    {
      kind: 'result',
      show: { control: 'dht11' },
      watch: (situation) =>
        climate(
          sensors(situation).map((item) => item.id),
          screens(situation).map((item) => item.id),
        ),
    },
  ],
} as const satisfies TaskDef;
