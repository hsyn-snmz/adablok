import type { TFunction } from 'i18next';
import { pinDef } from '@parts/registry';
import { BOARD_TYPES, isBoard } from '@shared/circuit/board';
import type { Circuit, WireEnd } from '@shared/project-schema';

/** Name of a pin of the board as it is printed on it. */
export const boardPinName = (pin: string): string =>
  BOARD_TYPES.map((type) => pinDef(type, pin)?.name).find(Boolean) ?? pin;

export const partName = (t: TFunction, type: string): string => t(`parts.${type}.name`);

export const pinName = (t: TFunction, type: string, pin: string): string =>
  isBoard(type) ? boardPinName(pin) : t(`parts.${type}.pins.${pinDef(type, pin)?.name ?? pin}`);

/** For example `LED, + leg`, `13` or `a10`. */
export function endName(t: TFunction, circuit: Circuit, end: WireEnd): string {
  const type = circuit.parts.find((part) => part.id === end.part)?.type;
  if (!type) return '';
  if (type === 'breadboard') {
    const rail = /^(?:top|bottom)([+-])/.exec(end.pin);
    return rail ? (rail[1] === '+' ? '+' : '−') : end.pin;
  }
  if (isBoard(type)) return boardPinName(end.pin);
  return `${partName(t, type)}, ${pinName(t, type, end.pin)}`;
}
