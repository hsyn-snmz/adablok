import { useMemo } from 'react';
import { pinDef } from '@parts/registry';
import type { PinDef } from '@parts/types';
import { boardOf } from '@shared/circuit/board';
import { rotate } from '@shared/circuit/geometry';
import type { Circuit } from '@shared/project-schema';
import { boardPinName } from './names';

/**
 * Small labels with the pin number beside the wires that start at the board. Where many wires start side by side there
 * is no room for them: that row goes without, its numbers are printed on the board.
 */
export function PinChips({ circuit }: { circuit: Circuit }) {
  const chips = useMemo(() => {
    const board = boardOf(circuit);
    if (!board) return [];
    const pins = new Map<string, string>();
    for (const wire of circuit.wires) {
      for (const end of [wire.from, wire.to])
        if (end.part === board.id && !pins.has(end.pin)) pins.set(end.pin, wire.color);
    }
    const local = [...pins]
      .map(([id, color]) => ({ id, color, pin: pinDef(board.type, id)! }))
      .filter(({ pin }) => pin);
    const crowded = new Set<string>();
    const rowOf = (pin: PinDef) => (pin.exit === 'left' || pin.exit === 'right' ? pin.exit : String(pin.y));
    const taken: { x: number; y: number; width: number }[] = [];
    return local
      .sort((a, b) => a.pin.x - b.pin.x)
      .map(({ id, color, pin }) => {
        const text = boardPinName(id);
        const width = 20 + text.length * 11;
        const out = pin.exit === 'down' ? 1 : -1;
        // At the end of the Mega the wires leave sideways, so the labels stand beside their pins.
        const sideways = pin.exit === 'left' ? -1 : pin.exit === 'right' ? 1 : 0;
        const free = (x: number, y: number) =>
          !taken.some((chip) => Math.abs(chip.x - x) < (chip.width + width) / 2 + 4 && Math.abs(chip.y - y) < 32) &&
          !local.some((other) => !sideways && other.pin.y === pin.y && Math.abs(other.pin.x - x) < width / 2 + 6);
        const side = width / 2 + 14;
        const places = [56, 90, 124, 158].flatMap((distance) =>
          sideways
            ? [{ x: pin.x + sideways * (distance + width / 2 - 6), y: pin.y }]
            : [
                { x: pin.x + side, y: pin.y + out * distance },
                { x: pin.x - side, y: pin.y + out * distance },
              ],
        );
        const place = places.find(({ x, y }) => free(x, y));
        if (!place) {
          crowded.add(rowOf(pin));
          return null;
        }
        taken.push({ ...place, width });
        const turned = rotate(place, board.rotation);
        return { id, text, color, width, row: rowOf(pin), x: board.x + turned.x, y: board.y + turned.y };
      })
      .filter((chip) => chip !== null)
      .filter((chip) => !crowded.has(chip.row));
  }, [circuit]);
  return (
    <g pointerEvents="none">
      {chips.map((chip) => (
        <g key={chip.id} transform={`translate(${chip.x} ${chip.y})`}>
          <rect
            x={-chip.width / 2 - 3}
            y="-17"
            width={chip.width + 6}
            height="34"
            rx="17"
            fill="#fff"
            style={{ filter: 'drop-shadow(0 2px 3px rgb(20 40 80 / 25%))' }}
          />
          <rect x={-chip.width / 2} y="-14" width={chip.width} height="28" rx="14" fill={chip.color} />
          <text textAnchor="middle" y="6" fontSize="17" fontWeight="700" fill="#fff">
            {chip.text}
          </text>
        </g>
      ))}
    </g>
  );
}
