import { controllerOf } from '@shared/circuit/board';
import { P } from '../generator/writer';
import type { BlockDef } from '../types';
import { choices, level, num, pinFor, symbols } from './args';

export const pinBlocks: BlockDef[] = [
  {
    id: 'pin',
    group: 'pins',
    shape: 'value',
    gives: 'Number',
    menu: false,
    args: { PIN: { kind: 'pin' } },
    code: (g) => {
      const pin = g.field('PIN');
      if (pin === '') g.problem('pin');
      return [pin || '?', P.atom];
    },
  },
  {
    id: 'pin_mode',
    group: 'pins',
    icon: 'pin',
    shape: 'command',
    args: { PIN: pinFor('any'), MODE: choices('mode', 'OUTPUT', 'INPUT', 'INPUT_PULLUP') },
    code: (g) => {
      const pin = g.pin('PIN', 'other');
      if (g.child('PIN')?.type === 'pin') g.program.setMode(pin, g.field('MODE'), g.block.id);
      else g.program.computedModes.add(pin);
      g.line(`pinMode(${pin}, ${g.field('MODE')});`);
    },
  },
  {
    id: 'digital_write',
    group: 'pins',
    basic: true,
    shape: 'command',
    args: { PIN: pinFor('output'), VALUE: level },
    code: (g) => g.line(`digitalWrite(${g.pin('PIN', 'write')}, ${g.value('VALUE')});`),
  },
  {
    id: 'analog_write',
    group: 'pins',
    basic: true,
    shape: 'command',
    args: { PIN: pinFor('pwm'), VALUE: num(128) },
    code: (g) => {
      const pin = g.pin('PIN', 'write');
      g.program.usePin(pin, 'pwm', g.block.id);
      g.line(`analogWrite(${pin}, ${g.value('VALUE')});`);
    },
  },
  {
    id: 'is_pressed',
    group: 'pins',
    basic: true,
    shape: 'value',
    gives: 'Boolean',
    args: { PIN: pinFor('input') },
    code: (g) => {
      const pin = g.pin('PIN', 'read');
      return [`digitalRead(${pin}) == ${g.program.circuit.pressedLevel(pin)}`, P.equal];
    },
  },
  {
    id: 'digital_read',
    group: 'pins',
    basic: true,
    shape: 'value',
    gives: 'Level',
    args: { PIN: pinFor('input') },
    code: (g) => [`digitalRead(${g.pin('PIN', 'read')})`, P.postfix],
  },
  {
    id: 'analog_read',
    group: 'pins',
    basic: true,
    shape: 'value',
    gives: 'Number',
    args: { PIN: pinFor('analog') },
    code: (g) => [`analogRead(${g.pin('PIN', 'analog')})`, P.postfix],
  },
  {
    id: 'level',
    group: 'pins',
    shape: 'value',
    gives: 'Level',
    args: { LEVEL: { kind: 'switch' } },
    code: (g) => [g.field('LEVEL'), P.atom],
  },
  {
    id: 'analog_reference',
    group: 'pins',
    icon: 'pin',
    shape: 'command',
    args: { REF: symbols('DEFAULT', 'INTERNAL', 'EXTERNAL') },
    code: (g) => {
      const ref = g.field('REF');
      // The Mega has two voltages inside; the one of the Uno has another name there.
      const mega = ref === 'INTERNAL' && controllerOf(g.program.circuit.board).chip === 'atmega2560';
      g.line(`analogReference(${mega ? 'INTERNAL1V1' : ref});`);
    },
  },
];
