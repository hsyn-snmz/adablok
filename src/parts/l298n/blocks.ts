import { choices, num, pinFor } from '@blocks/definitions/args';
import type { StatementWriter } from '@blocks/generator/writer';
import { P } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';

const PINS = {
  FORWARD: pinFor('output', 'l298n.in1'),
  BACKWARD: pinFor('output', 'l298n.in2'),
  POWER: pinFor('pwm', 'l298n.ena'),
};
const SECOND = { FORWARD: 'l298n.in3', BACKWARD: 'l298n.in4', POWER: 'l298n.enb' };
const MENU = [{}, { caption: 'second', legs: SECOND }];
const HELPER = `
void setMotor(int forwardPin, int backwardPin, int powerPin, int speed) {
  digitalWrite(forwardPin, speed > 0 ? HIGH : LOW);
  digitalWrite(backwardPin, speed < 0 ? HIGH : LOW);
  analogWrite(powerPin, abs(speed));
}`;

function setMotor(g: StatementWriter, speed: string): void {
  const pins = Object.keys(PINS).map((name) => g.pin(name, 'write'));
  if (pins[2] !== '?') g.program.usePin(pins[2]!, 'pwm', g.block.id);
  g.program.helper('setMotor', HELPER);
  g.line(`setMotor(${pins.join(', ')}, ${speed});`);
}

export const blocks: BlockDef[] = [
  {
    id: 'motor_run',
    group: 'parts',
    shape: 'command',
    args: { ...PINS, DIRECTION: choices('direction', 'forward', 'backward'), SPEED: num(200) },
    menu: MENU,
    code: (g) => setMotor(g, g.field('DIRECTION') === 'forward' ? g.value('SPEED') : `-${g.value('SPEED', P.postfix)}`),
  },
  {
    id: 'motor_stop',
    group: 'parts',
    shape: 'command',
    args: PINS,
    menu: MENU,
    code: (g) => setMotor(g, '0'),
  },
];
