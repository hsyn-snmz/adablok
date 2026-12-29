import { num } from '@blocks/definitions/args';
import type { BlockDef } from '@blocks/types';

const helper = (on: string, off: string) => `
void showDigit(const byte pins[], int digit) {
  const byte shapes[] = {63, 6, 91, 79, 102, 109, 125, 7, 127, 111};
  for (int i = 0; i < 7; i++) {
    bool lit = digit >= 0 && digit <= 9 && bitRead(shapes[digit], i);
    digitalWrite(pins[i], lit ? ${on} : ${off});
  }
}`;

export const blocks: BlockDef[] = [
  {
    id: 'digit_show',
    group: 'parts',
    shape: 'command',
    args: { VALUE: num(7) },
    code: (g) => {
      const { program, block } = g;
      const pins = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((leg) => program.circuit.pinOf(`digit.${leg}`));
      if (pins.every((pin) => pin !== undefined)) {
        for (const pin of pins) program.usePin(pin, 'write', block.id);
        program.need({
          key: 'object digitPins',
          text: `const byte digitPins[] = {${pins.join(', ')}};`,
          place: 'object',
        });
      } else {
        g.problem('wires');
        program.need({ key: 'object digitPins', text: 'const byte digitPins[] = {?};', place: 'object' });
      }
      const anode = program.circuit.settingOf('digit', 'common') === 'anode';
      program.helper('showDigit', anode ? helper('LOW', 'HIGH') : helper('HIGH', 'LOW'));
      g.line(`showDigit(digitPins, ${g.value('VALUE')});`);
    },
  },
];
