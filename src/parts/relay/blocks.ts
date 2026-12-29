import { choices, pinFor } from '@blocks/definitions/args';
import type { BlockDef } from '@blocks/types';

export const blocks: BlockDef[] = [
  {
    id: 'relay_set',
    group: 'parts',
    shape: 'command',
    args: { PIN: pinFor('output', 'relay.in'), STATE: choices('switched', 'on', 'off') },
    code: (g) => {
      const pin = g.pin('PIN', 'write');
      const { circuit } = g.program;
      const active = circuit.setting(pin, 'active') ?? circuit.settingOf('relay', 'active');
      const high = (g.field('STATE') === 'on') === (active !== 'LOW');
      g.line(`digitalWrite(${pin}, ${high ? 'HIGH' : 'LOW'});`);
    },
  },
];
