import { memo, useMemo } from 'react';
import { PartArtView } from '@parts/art-registry';
import type { LiveState } from '@parts/art-types';
import { WireArt, wirePath } from '@parts/common/wire';
import { partDef } from '@parts/registry';
import { isBoard } from '@shared/circuit/board';
import { HOLES_BY_ID } from '@shared/circuit/breadboard';
import { partBox, pinPosition, seatedLegs, type Point } from '@shared/circuit/geometry';
import { allWirePoints } from '@shared/circuit/routes';
import type { Circuit, PartInstance } from '@shared/project-schema';
import { unionBox } from './viewport';

const placeOf = (part: PartInstance) =>
  `translate(${part.x} ${part.y})${part.rotation ? ` rotate(${part.rotation})` : ''}`;

export const PartView = memo(function PartView({ part, state }: { part: PartInstance; state?: LiveState }) {
  return (
    <g transform={placeOf(part)} data-part={part.id}>
      <PartArtView type={part.type} props={part.props} state={state} />
    </g>
  );
});

/** Boards and modules lie below the wires, small parts stand on the boards. */
const isBase = (part: PartInstance) => !partDef(part.type).plugs;

/** Tints the row of holes between a wire and the leg it reaches. */
function StripTints({ circuit }: { circuit: Circuit }) {
  const tints = useMemo(() => {
    const parts = new Map(circuit.parts.map((part) => [part.id, part]));
    const rows = new Map<string, { board: PartInstance; holes: string[] }>();
    for (const hole of seatedLegs(circuit).values()) {
      const strip = HOLES_BY_ID.get(hole.pin)!.strip;
      if (!/^(upper|lower)/.test(strip)) continue;
      const key = `${hole.part}|${strip}`;
      const row = rows.get(key) ?? { board: parts.get(hole.part)!, holes: [] };
      row.holes.push(hole.pin);
      rows.set(key, row);
    }
    return circuit.wires.flatMap((wire) =>
      [wire.from, wire.to].flatMap((end, index) => {
        const strip = HOLES_BY_ID.get(end.pin)?.strip;
        const row = strip && rows.get(`${end.part}|${strip}`);
        if (!row || wire.color.toUpperCase() === '#343A46') return [];
        const places = [...row.holes, end.pin].map((hole) => pinPosition(row.board, hole));
        const box = unionBox(places.map((place) => ({ x: place.x - 7, y: place.y - 7, width: 14, height: 14 })));
        return [{ key: `${wire.id}-${index}`, box, color: wire.color }];
      }),
    );
  }, [circuit]);
  return tints.map(({ key, box, color }) => <rect key={key} {...box} rx="7" fill={color} opacity=".2" />);
}

export interface CircuitPictureProps {
  circuit: Circuit;
  states?: ReadonlyMap<string, LiveState>;
  /** A wire or part that glows because it is selected or explained. */
  glowWires?: ReadonlySet<string>;
  wirePaths?: ReadonlyMap<string, Point[]>;
}

/** Draws a circuit without any interaction. Used by the editor, the simulation and small project pictures. */
export const CircuitPicture = memo(function CircuitPicture({
  circuit,
  states,
  glowWires,
  wirePaths,
}: CircuitPictureProps) {
  const paths = useMemo(() => wirePaths ?? allWirePoints(circuit), [circuit, wirePaths]);
  const base = circuit.parts.filter(isBase);
  const small = circuit.parts.filter((part) => !isBase(part));
  return (
    <>
      {base.map((part) => (
        <PartView key={part.id} part={part} state={states?.get(part.id)} />
      ))}
      <StripTints circuit={circuit} />
      {small.map((part) => (
        <PartView key={part.id} part={part} state={states?.get(part.id)} />
      ))}
      {circuit.wires.map((wire) => {
        const points = paths.get(wire.id) ?? [];
        return (
          <g key={wire.id} data-wire={wire.id}>
            {glowWires?.has(wire.id) && (
              <path
                d={wirePath(points)}
                fill="none"
                stroke={wire.color}
                strokeWidth="26"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity=".32"
              />
            )}
            <WireArt points={points} color={wire.color} />
            {/* A wider invisible line makes the thin wire easy to hit. */}
            <path d={wirePath(points)} fill="none" stroke="transparent" strokeWidth="20" pointerEvents="stroke" />
          </g>
        );
      })}
    </>
  );
});

const THUMB_SHAPE = 1.54;
/** A small picture of a project: its parts, without the empty rest of the boards. */
export function CircuitThumb({ circuit }: { circuit: Circuit }) {
  const small = circuit.parts.filter((part) => part.type !== 'breadboard' && !isBoard(part.type));
  const box = unionBox((small.length > 0 ? small : circuit.parts).map(partBox));
  // The shape of the picture on a card, so that no part is cut off and no strip stays empty.
  const width = Math.max(box.width + 40, 300, (box.height + 40) * THUMB_SHAPE);
  const height = width / THUMB_SHAPE;
  const x = box.x + box.width / 2 - width / 2;
  const y = box.y + box.height / 2 - height / 2;
  return (
    <span className="thumb">
      <svg viewBox={`${x} ${y} ${width} ${height}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <CircuitPicture circuit={circuit} />
      </svg>
    </span>
  );
}
