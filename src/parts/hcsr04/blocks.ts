import { pinFor } from '@blocks/definitions/args';
import { P } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';

const HELPER = `
int readDistance(int trig, int echo) {
  digitalWrite(trig, LOW);
  delayMicroseconds(2);
  digitalWrite(trig, HIGH);
  delayMicroseconds(10);
  digitalWrite(trig, LOW);
  long time = pulseIn(echo, HIGH, 30000);
  if (time == 0) return -1;
  return time / 58;
}`;

export const blocks: BlockDef[] = [
  {
    id: 'distance',
    group: 'parts',
    shape: 'value',
    gives: 'Number',
    args: { TRIG: pinFor('output', 'hcsr04.trig'), ECHO: pinFor('input', 'hcsr04.echo') },
    code: (g) => {
      g.program.helper('readDistance', HELPER);
      return [`readDistance(${g.pin('TRIG', 'write')}, ${g.pin('ECHO', 'read')})`, P.postfix];
    },
  },
];
