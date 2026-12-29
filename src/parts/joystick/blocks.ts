import { contact, reading } from '@blocks/definitions/readings';
import type { BlockDef } from '@blocks/types';

export const blocks: BlockDef[] = [
  reading('stick_read', 'joystick.vrx', [
    { caption: 'sideways' },
    { caption: 'upDown', legs: { PIN: 'joystick.vry' } },
  ]),
  contact('stick_pressed', 'joystick.sw'),
];
