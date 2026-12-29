import { pinFor } from '@blocks/definitions/args';
import { P } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';

/** The other half of the divider is a resistor of 10k. */
const helper = (name: string, ratio: string, beta: string) => `
float ${name}(int pin) {
  float value = constrain(analogRead(pin), 1, 1022);
  float ratio = ${ratio};
  return 1.0 / (log(ratio) / ${beta} + 1.0 / 298.15) - 273.15;
}`;

export const blocks: BlockDef[] = [
  {
    id: 'ntc_read',
    group: 'parts',
    shape: 'value',
    gives: 'Number',
    args: { PIN: pinFor('analog', 'ntc.a') },
    code: (g) => {
      const pin = g.pin('PIN', 'analog');
      const { circuit } = g.program;
      const low = circuit.sensorSide(pin) === 'ground';
      const name = low ? 'readNtcLow' : 'readNtc';
      const ratio = low ? 'value / (1023 - value)' : '(1023 - value) / value';
      const beta = circuit.setting(pin, 'beta') ?? circuit.settingOf('ntc', 'beta') ?? 3950;
      g.program.helper(name, helper(name, ratio, `${String(beta)}.0`));
      return [`${name}(${pin})`, P.postfix];
    },
  },
];
