import { choices, pinFor } from '@blocks/definitions/args';
import { objectName } from '@blocks/definitions/readings';
import { P } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';

export const blocks: BlockDef[] = [
  {
    id: 'dht_read',
    group: 'parts',
    shape: 'value',
    gives: 'Number',
    args: { PIN: pinFor('input', 'dht11.data'), WHAT: choices('climate', 'readTemperature', 'readHumidity') },
    menu: [{ caption: 'temperature' }, { caption: 'humidity', fields: { WHAT: 'readHumidity' } }],
    code: (g) => {
      const pin = g.pin('PIN', 'other');
      const name = objectName('dht', pin);
      if (pin !== '?') {
        g.program.include('DHT.h');
        g.program.need({ key: `object ${name}`, text: `DHT ${name}(${pin}, DHT11);`, place: 'object' });
        g.program.need({ key: `begin ${name}`, text: `${name}.begin();`, place: 'setup' });
      }
      return [`${name}.${g.field('WHAT')}()`, P.postfix];
    },
  },
];
