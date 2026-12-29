import { P } from '../generator/writer';
import type { BlockDef, MenuEntry } from '../types';
import { pinFor } from './args';

/** `analogRead` under the name of a sensor. */
export const reading = (id: string, leg: string, menu?: MenuEntry[]): BlockDef => ({
  id,
  group: 'parts',
  shape: 'value',
  gives: 'Number',
  ...(menu ? { menu } : {}),
  args: { PIN: pinFor('analog', leg) },
  code: (g) => [`analogRead(${g.pin('PIN', 'analog')})`, P.postfix],
});

/** A question whose level for yes depends on the setting of the sensor. */
export const sensing = (id: string, leg: string): BlockDef => ({
  id,
  group: 'parts',
  shape: 'value',
  gives: 'Boolean',
  args: { PIN: pinFor('input', leg) },
  code: (g) => {
    const pin = g.pin('PIN', 'read');
    const active =
      g.program.circuit.setting(pin, 'active') ?? g.program.circuit.settingOf(leg.split('.')[0]!, 'active');
    return [`digitalRead(${pin}) == ${String(active ?? 'HIGH')}`, P.equal];
  },
});

/** A question about something that joins the pin with GND or 5V, like a button. */
export const contact = (id: string, leg: string): BlockDef => ({
  id,
  group: 'parts',
  shape: 'value',
  gives: 'Boolean',
  args: { PIN: pinFor('input', leg) },
  code: (g) => {
    const pin = g.pin('PIN', 'read');
    return [`digitalRead(${pin}) == ${g.program.circuit.pressedLevel(pin)}`, P.equal];
  },
});

/** Name of the object that belongs to pins, for example `servo9`. */
export const objectName = (name: string, pin: string): string => name + pin.replace(/\W/g, '');
