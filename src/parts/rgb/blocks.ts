import { choices, num, pinFor } from '@blocks/definitions/args';
import type { StatementWriter } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';
import { COLORS } from '../common/colors';

const PINS = {
  REDPIN: pinFor('pwm', 'rgb.red'),
  GREENPIN: pinFor('pwm', 'rgb.green'),
  BLUEPIN: pinFor('pwm', 'rgb.blue'),
};
const helper = (level: (name: string) => string) => `
void setColor(int redPin, int greenPin, int bluePin, int red, int green, int blue) {
  analogWrite(redPin, ${level('red')});
  analogWrite(greenPin, ${level('green')});
  analogWrite(bluePin, ${level('blue')});
}`;

function setColor(g: StatementWriter, color: string): void {
  const pins = Object.keys(PINS).map((name) => {
    const pin = g.pin(name, 'write');
    if (pin !== '?') g.program.usePin(pin, 'pwm', g.block.id);
    return pin;
  });
  const { circuit } = g.program;
  const anode = (circuit.setting(pins[0]!, 'common') ?? circuit.settingOf('rgb', 'common')) === 'anode';
  g.program.helper(
    'setColor',
    helper((name) => (anode ? `255 - ${name}` : name)),
  );
  g.line(`setColor(${pins.join(', ')}, ${color});`);
}

export const blocks: BlockDef[] = [
  {
    id: 'rgb_color',
    group: 'parts',
    shape: 'command',
    args: { ...PINS, COLOR: choices('color', ...Object.keys(COLORS)) },
    code: (g) => setColor(g, COLORS[g.field('COLOR')]!),
  },
  {
    id: 'rgb_mix',
    group: 'parts',
    shape: 'command',
    args: { ...PINS, RED: num(255), GREEN: num(0), BLUE: num(80) },
    code: (g) => setColor(g, `${g.value('RED')}, ${g.value('GREEN')}, ${g.value('BLUE')}`),
  },
];
