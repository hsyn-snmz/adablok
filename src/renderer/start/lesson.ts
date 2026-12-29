import { EXAMPLES } from '../home/examples';

/** The first ready project: an LED at pin 13. */
export const LESSON = EXAMPLES.find(({ id }) => id === 'led')!.project;

/** The block to drag: "turn the LED on". */
export const COMMAND = {
  type: 'digital_write',
  id: 'on',
  inputs: {
    PIN: { shadow: { type: 'pin', fields: { PIN: '13' }, extraState: { use: 'output' } } },
    VALUE: { shadow: { type: 'level', fields: { LEVEL: 'HIGH' } } },
  },
};
