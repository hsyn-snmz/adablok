import type { ArgDef, OptionDef, PinUse } from '../types';

/** Short forms for the arguments that most blocks share. */
export const num = (value: number): ArgDef => ({
  kind: 'value',
  accepts: 'number',
  shadow: { type: 'number', fields: { NUM: value } },
});
export const anyValue = (value = 0): ArgDef => ({
  kind: 'value',
  accepts: 'any',
  shadow: { type: 'number', fields: { NUM: value } },
});
export const words = (value: string, accepts: 'text' | 'any' = 'text'): ArgDef => ({
  kind: 'value',
  accepts,
  shadow: { type: 'text', fields: { TEXT: value } },
});
export const question: ArgDef = { kind: 'value', accepts: 'question' };
export const body: ArgDef = { kind: 'body' };
export const pinFor = (use: PinUse, leg?: string): ArgDef => ({
  kind: 'value',
  accepts: 'number',
  shadow: { type: 'pin', fields: { PIN: '' }, extraState: { use } },
  ...(leg ? { leg } : {}),
});
export const level: ArgDef = {
  kind: 'value',
  accepts: 'number',
  shadow: { type: 'level', fields: { LEVEL: 'HIGH' } },
};

/** Options with the same text in every language; `value=text` when they differ. */
export const symbols = (...options: string[]): ArgDef => ({
  kind: 'option',
  options: options.map((option): OptionDef => {
    const [value, label] = option.split('|');
    return { value: value!, label: label ?? value! };
  }),
});
/** Options whose texts are in the language files under `blocks.options`. */
export const choices = (key: string, ...values: string[]): ArgDef => ({
  kind: 'option',
  key,
  options: values.map((value) => ({ value })),
});
