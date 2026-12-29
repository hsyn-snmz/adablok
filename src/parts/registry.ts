import type { PartDef, PinDef } from './types';

// Every folder with a part.ts is a part; adding one needs no change here.
const files = import.meta.glob<{ part: PartDef }>('./*/part.ts', { eager: true });

export const PARTS: ReadonlyMap<string, PartDef> = new Map(
  Object.values(files)
    .map((file) => file.part)
    .sort((a, b) => a.order - b.order)
    .map((part) => [part.id, part]),
);

export function partDef(type: string): PartDef {
  const part = PARTS.get(type);
  if (!part) throw new Error(`Unknown part: ${type}`);
  return part;
}

const pinMaps = new Map<PartDef, Map<string, PinDef>>();
export function pinDef(type: string, pin: string): PinDef | undefined {
  const part = partDef(type);
  let pins = pinMaps.get(part);
  if (!pins) pinMaps.set(part, (pins = new Map(part.pins.map((item) => [item.id, item]))));
  return pins.get(pin);
}

export function defaultProps(type: string): Record<string, string | number> {
  const part = partDef(type);
  return Object.fromEntries(
    [...(part.settings ?? []), ...(part.controls ?? [])].map((item) => [item.id, item.default]),
  );
}

type Props = Readonly<Record<string, string | number | boolean>>;
/** The settings of a part; older projects may lack some of them. */
export const propsOf = ({ type, props }: { type: string; props: Props }): Props => ({
  ...defaultProps(type),
  ...props,
});

/** The pins that a part has with its settings. */
export function pinsOf(part: { type: string; props: Props }): PinDef[] {
  const { pins, lacks } = partDef(part.type);
  const missing = lacks?.(propsOf(part)) ?? [];
  return missing.length > 0 ? pins.filter((pin) => !missing.includes(pin.id)) : pins;
}
