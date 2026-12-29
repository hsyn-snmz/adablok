import { partDef, propsOf } from '@parts/registry';
import type { Circuit, PartInstance, Wire, WireEnd } from '../project-schema';
import { boardOf, controllerOf, isBoard } from './board';
import { HOLES, HOLES_BY_ID } from './breadboard';
import { findSeat, overlaps, partBox, partsOnBoard, pinPosition, seatedLegs, usedHoles, type Point } from './geometry';
import { boardNet, buildNetlist, targetsOf } from './netlist';
import { BOARD_PLACES, newId, newPart } from './new-project';

export const WIRE_COLORS = [
  '#E8670F',
  '#0F9A82',
  '#C43B8E',
  '#2F6FE4',
  '#E0A800',
  '#7A4BD6',
  '#5C8A1C',
  '#8A5A34',
  '#D92F26',
  '#343A46',
] as const;
const GROUND_COLOR = '#343A46';
const POWER_COLOR = '#D92F26';

const replacePart = (circuit: Circuit, part: PartInstance): Circuit => ({
  ...circuit,
  parts: circuit.parts.map((item) => (item.id === part.id ? part : item)),
});

/** Moves a part; what is plugged into a breadboard moves with it. */
export function movePart(circuit: Circuit, id: string, dx: number, dy: number): Circuit {
  const part = circuit.parts.find((item) => item.id === id);
  if (!part) return circuit;
  const moving = part.type === 'breadboard' ? partsOnBoard(circuit, id) : new Set<string>();
  moving.add(id);
  return {
    ...circuit,
    parts: circuit.parts.map((item) => (moving.has(item.id) ? { ...item, x: item.x + dx, y: item.y + dy } : item)),
  };
}

/** Lets go of a part: into the holes below it, or where it is. Undefined when it cannot stay there. */
export function dropPart(circuit: Circuit, part: PartInstance): PartInstance | undefined {
  const seat = findSeat(circuit, part);
  if (!seat) return { ...part, x: Math.round(part.x), y: Math.round(part.y) };
  return seat.fits ? { ...part, x: seat.x, y: seat.y } : undefined;
}

/** Puts a part as close to a point as possible, preferably into a breadboard and not on top of other parts. */
export function placeNear(circuit: Circuit, part: PartInstance, point: Point): PartInstance {
  const others = circuit.parts.filter((item) => item.id !== part.id);
  const box = partBox(part);
  const center = { x: box.x + box.width / 2 - part.x, y: box.y + box.height / 2 - part.y };
  const wanted = { x: Math.round(point.x - center.x), y: Math.round(point.y - center.y) };

  if (partDef(part.type).plugs) {
    const small = others.filter((item) => partDef(item.type).plugs).map(partBox);
    const places = others
      .filter((item) => item.type === 'breadboard')
      .flatMap((board) => HOLES.map((hole) => pinPosition(board, hole.id)))
      .map((place) => ({ ...place, distance: Math.hypot(place.x - wanted.x, place.y - wanted.y) }))
      .sort((a, b) => a.distance - b.distance);
    for (const place of places) {
      const candidate = { ...part, x: place.x, y: place.y };
      if (small.some((other) => overlaps(partBox(candidate), other))) continue;
      const seat = findSeat(circuit, candidate);
      if (seat?.fits && seat.x === place.x && seat.y === place.y) return candidate;
    }
  }
  const taken = others.map(partBox);
  for (let ring = 0; ring < 80; ring++) {
    for (let step = 0; step < Math.max(1, ring * 8); step++) {
      const angle = (step / Math.max(1, ring * 8)) * 2 * Math.PI;
      const candidate = {
        ...part,
        x: Math.round(wanted.x + Math.cos(angle) * ring * 40),
        y: Math.round(wanted.y + Math.sin(angle) * ring * 40),
      };
      if (!taken.some((other) => overlaps(partBox(candidate), other))) return candidate;
    }
  }
  return { ...part, ...wanted };
}

export const addPart = (circuit: Circuit, part: PartInstance): Circuit => ({
  ...circuit,
  parts: [...circuit.parts, part],
});

export function duplicatePart(circuit: Circuit, id: string): { circuit: Circuit; part: PartInstance } | undefined {
  const source = circuit.parts.find((item) => item.id === id);
  if (!source || isBoard(source.type)) return undefined;
  const box = partBox(source);
  const part = placeNear(
    circuit,
    { ...source, id: newId() },
    { x: box.x + box.width * 1.5 + 20, y: box.y + box.height / 2 },
  );
  return { circuit: addPart(circuit, part), part };
}

/** Turns a part by 90 degrees. A plugged-in part turns on until it fits again. */
export function rotatePart(circuit: Circuit, id: string): Circuit | undefined {
  const part = circuit.parts.find((item) => item.id === id);
  if (!part) return undefined;
  const seated = [...seatedLegs(circuit).keys()].some((leg) => leg.startsWith(`${id}:`));
  const before = partBox(part);
  for (let turn = 90; turn < 360; turn += 90) {
    const turned = { ...part, rotation: ((part.rotation + turn) % 360) as PartInstance['rotation'] };
    if (!seated) {
      const after = partBox(turned);
      turned.x += Math.round(before.x + before.width / 2 - after.x - after.width / 2);
      turned.y += Math.round(before.y + before.height / 2 - after.y - after.height / 2);
      return movePartsOfBoard(circuit, part, dropPart(circuit, turned) ?? turned);
    }
    const placed = dropPart(circuit, turned);
    if (placed) return replacePart(circuit, placed);
  }
  return undefined;
}

/** Turns what is plugged into a breadboard together with the board. */
function movePartsOfBoard(circuit: Circuit, before: PartInstance, after: PartInstance): Circuit {
  if (before.type !== 'breadboard') return replacePart(circuit, after);
  const legs = seatedLegs(circuit);
  const turn = (after.rotation - before.rotation + 360) % 360;
  const onBoard = partsOnBoard(circuit, before.id);
  return {
    ...circuit,
    parts: circuit.parts.map((item) => {
      if (item.id === before.id) return after;
      if (!onBoard.has(item.id)) return item;
      const hole = legs.get(`${item.id}:${partDef(item.type).pins[0]!.id}`)!;
      const place = pinPosition(after, hole.pin);
      return { ...item, ...place, rotation: ((item.rotation + turn) % 360) as PartInstance['rotation'] };
    }),
  };
}

export function removePart(circuit: Circuit, id: string): Circuit {
  return {
    parts: circuit.parts.filter((part) => part.id !== id),
    wires: circuit.wires.filter((wire) => wire.from.part !== id && wire.to.part !== id),
  };
}

export function setProp(circuit: Circuit, id: string, prop: string, value: string | number | boolean): Circuit {
  const part = circuit.parts.find((item) => item.id === id);
  if (!part) return circuit;
  const changed = { ...part, props: { ...part.props, [prop]: value } };
  const next = replacePart(circuit, changed);
  // Wires at pins that the part has no longer would lead nowhere.
  const missing = partDef(part.type).lacks?.(propsOf(changed)) ?? [];
  if (missing.length === 0) return next;
  const gone = (end: WireEnd) => end.part === id && missing.includes(end.pin);
  return { ...next, wires: next.wires.filter((wire) => !gone(wire.from) && !gone(wire.to)) };
}

/** Red for 5V, black for ground, otherwise the colour of the part or the next unused one. */
export function wireColorFor(circuit: Circuit, from: WireEnd, to: WireEnd): string {
  const joined = buildNetlist({ ...circuit, wires: [...circuit.wires, { id: 'new', from, to, color: GROUND_COLOR }] });
  const net = joined.netOf(from.part, from.pin);
  if (boardNet(joined, 'GND1') === net) return GROUND_COLOR;
  if (['5V', '3V3'].some((pin) => boardNet(joined, pin) === net)) return POWER_COLOR;
  // A wire that continues another one keeps its colour.
  const same = circuit.wires.find((wire) => net.wires.includes(wire.id));
  if (same) return same.color;
  const used = new Set(circuit.wires.map((wire) => wire.color.toUpperCase()));
  const own = targetsOf(joined, net)
    .map((target) => partDef(target.type).wireColor)
    .find((color) => color && !used.has(color.toUpperCase()));
  if (own) return own;
  const free = WIRE_COLORS.slice(0, 8);
  return free.find((color) => !used.has(color.toUpperCase())) ?? free[circuit.wires.length % free.length]!;
}

export function addWire(circuit: Circuit, from: WireEnd, to: WireEnd): { circuit: Circuit; wire: Wire } | undefined {
  const same = (a: WireEnd, b: WireEnd) => a.part === b.part && a.pin === b.pin;
  if (same(from, to)) return undefined;
  const exists = circuit.wires.some(
    (wire) => (same(wire.from, from) && same(wire.to, to)) || (same(wire.from, to) && same(wire.to, from)),
  );
  if (exists) return undefined;
  const wire = { id: newId(), from, to, color: wireColorFor(circuit, from, to) };
  return { circuit: { ...circuit, wires: [...circuit.wires, wire] }, wire };
}

/** A wire cannot end on a leg that is plugged in, so it moves into a free hole beside it. */
export function tidyBoard(circuit: Circuit): Circuit {
  const board = boardOf(circuit);
  const legs = seatedLegs(circuit);
  const used = usedHoles(circuit);
  let changed = false;
  const beside = (end: WireEnd): WireEnd => {
    const seat = end.part === board?.id ? legs.get(`${end.part}:${end.pin}`) : undefined;
    const strip = seat && HOLES_BY_ID.get(seat.pin)!.strip;
    const free = strip && HOLES.find((hole) => hole.strip === strip && !used.has(`${seat.part}:${hole.id}`));
    if (!free) return end;
    used.add(`${seat.part}:${free.id}`);
    changed = true;
    return { part: seat.part, pin: free.id };
  };
  const wires = circuit.wires.map((wire) => ({ ...wire, from: beside(wire.from), to: beside(wire.to) }));
  return changed ? { ...circuit, wires } : circuit;
}

/** Pins with another name on the other board. */
const OTHER_NAMES: Record<string, Record<string, string>> = {
  nano: { SDA: 'A4', SCL: 'A5', GND3: 'GND2', GND4: 'GND2', GND5: 'GND2', IOREF: '5V', '5V2': '5V', '5V3': '5V' },
  uno: { RESET2: 'RESET', GND4: 'GND3', GND5: 'GND3', '5V2': '5V', '5V3': '5V' },
  mega: { RESET2: 'RESET' },
};

/** The Uno and the Mega differ only at their right end, so what stands to the right of the board makes room. */
function makeRoom(circuit: Circuit, old: PartInstance, fresh: PartInstance): Circuit {
  const [before, after] = [partBox(old), partBox(fresh)];
  const edge = before.x + before.width;
  const step = after.x + after.width - edge;
  const moved = circuit.parts.map((part) =>
    part.id !== old.id && partBox(part).x >= edge ? { ...part, x: part.x + step } : part,
  );
  const boxes = moved.map((part) => partBox(part.id === old.id ? fresh : part));
  // Narrower again: the parts only come back when nothing is in their way.
  const crash = circuit.parts.some(
    (part, i) =>
      moved[i] !== part && boxes.some((box, j) => j !== i && moved[j] === circuit.parts[j] && overlaps(box, boxes[i]!)),
  );
  return crash ? circuit : { ...circuit, parts: moved };
}

/** Puts another kind of board in the place of the board. Everything stays connected with the pins of the same name. */
export function changeBoard(before: Circuit, type: string): Circuit {
  const old = boardOf(before);
  if (!old || old.type === type) return before;
  const straight = old.rotation === 0 && !partDef(old.type).plugs && !partDef(type).plugs;
  const circuit = straight ? makeRoom(before, old, { ...old, type }) : before;
  // The two pins that displays need are other ones on the Mega. Other parts on them stay at the pin of the same name.
  const netlist = buildNetlist(circuit);
  const [from, to] = [controllerOf(old.type).i2c, controllerOf(type).i2c];
  const busPin = (pin: string): string | undefined => {
    const leg = pin === from.sda ? 'sda' : pin === from.scl ? 'scl' : undefined;
    if (!leg || from.sda === to.sda) return undefined;
    return boardNet(netlist, pin)?.pins.some((end) => end.pin === leg) ? to[leg] : undefined;
  };
  const pinOf = (pin: string): string | undefined => {
    const name = busPin(pin) ?? OTHER_NAMES[type]?.[pin] ?? pin;
    return partDef(type).pins.some((item) => item.id === name) ? name : undefined;
  };
  const legs = [...seatedLegs(circuit)].filter(([leg]) => leg.startsWith(`${old.id}:`));
  const breadboard = circuit.parts.find(
    (part) => part.type === 'breadboard' && (!legs[0] || part.id === legs[0][1].part),
  );
  const others: Circuit = { ...circuit, parts: circuit.parts.filter((part) => part.id !== old.id) };

  // The place: a plugged board starts on an empty breadboard, everything else where the old one was.
  const id = circuit.parts.some((part) => part.id === `${type}1`) ? newId() : `${type}1`;
  const fresh = { ...newPart(type, 0, 0, id), rotation: legs.length > 0 ? (0 as const) : old.rotation };
  let board: PartInstance;
  const place = BOARD_PLACES[type]!;
  const empty =
    breadboard &&
    breadboard.rotation === 0 &&
    ![...usedHoles(circuit)].some((hole) => hole.startsWith(`${breadboard.id}:`));
  if (partDef(type).plugs && empty)
    board = { ...fresh, rotation: 0, x: breadboard.x + place.x, y: breadboard.y + place.y };
  else {
    const box = partBox(old);
    // The Uno and the Mega have their common pins at the same places, so those stay where they were.
    const same = partBox({ ...fresh, x: old.x, y: old.y });
    const middle =
      !partDef(old.type).plugs && !partDef(type).plugs
        ? { x: same.x + same.width / 2, y: same.y + same.height / 2 }
        : legs.length > 0 && breadboard
          ? { x: breadboard.x + place.x + 245, y: breadboard.y + place.y + 210 }
          : { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const own = partBox(fresh);
    board = partDef(type).plugs
      ? { ...fresh, x: Math.round(middle.x - own.x - own.width / 2), y: Math.round(middle.y - own.y - own.height / 2) }
      : placeNear(others, fresh, middle);
  }

  // The wires: those in the row of a leg go to the pin; a part in that row gets a wire of its own.
  let wires = circuit.wires;
  const moveEnds = (fits: (end: WireEnd) => boolean, pin: string) => {
    const moved = (end: WireEnd) => (fits(end) ? { part: board.id, pin } : end);
    wires = wires.map((wire) => ({ ...wire, from: moved(wire.from), to: moved(wire.to) }));
  };
  const added: { pin: string; hole: WireEnd }[] = [];
  const otherLegs = [...seatedLegs(others).values()];
  for (const [leg, hole] of legs) {
    const pin = pinOf(leg.slice(old.id.length + 1));
    if (!pin) continue;
    const { strip } = HOLES_BY_ID.get(hole.pin)!;
    const inRow = (end: WireEnd) => end.part === hole.part && HOLES_BY_ID.get(end.pin)?.strip === strip;
    if (otherLegs.some(inRow)) added.push({ pin, hole });
    else moveEnds(inRow, pin);
  }
  for (const { id: pin } of partDef(old.type).pins) {
    const next = pinOf(pin);
    if (next) moveEnds((end) => end.part === old.id && end.pin === pin, next);
  }
  // What is left was on a pin that the new board does not have.
  wires = wires.filter((wire) => wire.from.part !== old.id && wire.to.part !== old.id);
  let result: Circuit = {
    ...circuit,
    parts: circuit.parts.map((part) => (part.id === old.id ? board : part)),
    wires,
  };
  for (const { pin, hole } of added) result = addWire(result, { part: board.id, pin }, hole)?.circuit ?? result;
  return tidyBoard(result);
}

export const removeWire = (circuit: Circuit, id: string): Circuit => ({
  ...circuit,
  wires: circuit.wires.filter((wire) => wire.id !== id),
});

export const setWireColor = (circuit: Circuit, id: string, color: string): Circuit => ({
  ...circuit,
  wires: circuit.wires.map((wire) => (wire.id === id ? { ...wire, color } : wire)),
});

export function createPart(circuit: Circuit, type: string, point: Point): PartInstance {
  return placeNear(circuit, newPart(type, 0, 0), point);
}
