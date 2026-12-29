import { pinFor } from '@blocks/definitions/args';
import type { StatementWriter } from '@blocks/generator/writer';
import { P } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';
import { REMOTE_KEYS } from './keys';

/** The library reads its pin from a line before it, so that line comes first. */
function prepare({ program }: StatementWriter, pin: string | undefined): void {
  if (pin === undefined || pin === '?') return;
  program.need({ key: 'define IR_RECEIVE_PIN', text: `#define IR_RECEIVE_PIN ${pin}`, place: 'include' });
  program.need({ key: 'define NO_LED', text: '#define NO_LED_RECEIVE_FEEDBACK_CODE', place: 'include' });
  program.include('TinyIRReceiver.hpp');
  program.need({ key: 'begin remote', text: 'initPCIInterruptForTinyIRReceiver();', place: 'setup' });
}

export const blocks: BlockDef[] = [
  {
    id: 'remote_pressed',
    group: 'parts',
    shape: 'value',
    gives: 'Boolean',
    args: { PIN: pinFor('input', 'ir-receiver.out') },
    code: (g) => {
      const pin = g.pin('PIN', 'other');
      prepare(g, pin);
      return ['TinyIRReceiverDecode()', P.postfix];
    },
  },
  {
    id: 'remote_key',
    group: 'parts',
    shape: 'value',
    gives: 'Number',
    code: (g) => {
      const pin = g.program.circuit.pinOf('ir-receiver.out');
      if (!pin) g.problem('wires');
      prepare(g, pin);
      return ['TinyIRReceiverData.Command', P.postfix];
    },
  },
  {
    id: 'remote_button',
    group: 'parts',
    shape: 'value',
    gives: 'Number',
    args: {
      KEY: { kind: 'option', options: REMOTE_KEYS.map(({ label, code }) => ({ value: String(code), label })) },
    },
    code: (g) => [g.field('KEY'), P.atom],
  },
];
