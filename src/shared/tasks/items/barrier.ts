import { num } from '@parts/art-types';
import { decisions, inGroup, keeps } from '../conditions';
import type { Node } from '../program';
import type { Situation, TaskDef } from '../types';
import { answers } from '../watch';

const NEAR = 15;
const eyes = ({ wiring }: Situation) =>
  wiring.modules('hcsr04', { vcc: 'power', gnd: 'ground', trig: 'pin', echo: 'pin' });
const arms = ({ wiring }: Situation) => wiring.modules('servo', { vcc: 'power', gnd: 'ground', signal: 'pin' });

const readsDistance =
  (situation: Situation) =>
  (node: Node): boolean => {
    if (node.type !== 'distance') return false;
    const trig = situation.program.pinOf(node, 'TRIG');
    const echo = situation.program.pinOf(node, 'ECHO');
    return eyes(situation).some(
      ({ pins }) => (trig ?? pins['trig']) === pins['trig'] && (echo ?? pins['echo']) === pins['echo'],
    );
  };
const turns = (situation: Situation, nodes: Node[], fits: (angle: number) => boolean) =>
  nodes.some((node) => {
    if (node.type !== 'servo_write') return false;
    const pin = situation.program.pinOf(node);
    const angle = situation.program.valueOf(node.inputs['ANGLE']?.[0]);
    return (
      arms(situation).some(({ pins }) => pin === undefined || pins['signal'] === pin) &&
      (angle === undefined || fits(Number(angle)))
    );
  });

export const barrier = {
  id: 'barrier',
  steps: [
    { kind: 'circuit', show: { parts: ['hcsr04'] }, done: (situation) => eyes(situation).length > 0 },
    { kind: 'circuit', show: { parts: ['servo'] }, done: (situation) => arms(situation).length > 0 },
    inGroup('variables', (situation) => keeps(situation, readsDistance(situation))),
    inGroup('logic', (situation) =>
      decisions(situation, readsDistance(situation)).some(({ branches }) => {
        const open = branches.findIndex((branch) => turns(situation, branch, (angle) => angle >= 60));
        return (
          open >= 0 &&
          branches.some((branch, index) => index !== open && turns(situation, branch, (angle) => angle <= 30))
        );
      }),
    ),
    {
      kind: 'result',
      show: { control: 'hcsr04' },
      watch: (situation) =>
        answers(
          2500,
          (moment) => {
            const distance = moment.setting(eyes(situation)[0]?.id ?? '', 'distance');
            const angle = num(moment.state(arms(situation)[0]?.id ?? '')['angle']);
            return {
              key: Math.abs(distance - NEAR) <= 1 ? null : distance < NEAR,
              shown: angle >= 70 ? 'open' : angle <= 20 ? 'closed' : 'between',
            };
          },
          (phases) => phases.length === 2 && phases.every(({ key, shown }) => shown === (key ? 'open' : 'closed')),
        ),
    },
  ],
} as const satisfies TaskDef;
