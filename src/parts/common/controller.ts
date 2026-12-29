import type { Controller } from '../types';

/** The Uno and the Nano have the same chip. */
export const ATMEGA328P = {
  chip: 'atmega328p',
  pwm: ['3', '5', '6', '9', '10', '11'],
  interrupts: ['2', '3'],
  i2c: { sda: 'A4', scl: 'A5' },
  toneTimer: ['3', '11'],
  servoTimer: ['9', '10'],
} satisfies Partial<Controller>;
