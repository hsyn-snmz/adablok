import { num, pinFor } from '@blocks/definitions/args';
import { objectName } from '@blocks/definitions/readings';
import type { BlockDef } from '@blocks/types';

export const blocks: BlockDef[] = [
  {
    id: 'servo_write',
    group: 'parts',
    shape: 'command',
    args: { PIN: pinFor('output', 'servo.signal'), ANGLE: num(90) },
    code: (g) => {
      const pin = g.pin('PIN', 'other');
      const name = objectName('servo', pin);
      if (pin !== '?') {
        g.program.include('Servo.h');
        g.program.need({ key: `object ${name}`, text: `Servo ${name};`, place: 'object' });
        g.program.need({ key: `begin ${name}`, text: `${name}.attach(${pin});`, place: 'setup' });
      }
      g.line(`${name}.write(${g.value('ANGLE')});`);
    },
  },
];
