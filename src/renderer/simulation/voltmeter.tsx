import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { pinsOf } from '@parts/registry';
import { coveredHoles, pinPosition, type Point } from '@shared/circuit/geometry';
import type { Circuit, WireEnd } from '@shared/project-schema';
import { hitEnd } from '../circuit/hit-test';
import { endName } from '../circuit/names';
import { toCircuit, type Viewport } from '../circuit/viewport';
import { useSimulation } from '../stores/simulation';
import { moveProbe, putVoltmeterAway, useVoltmeter, type ProbeColor } from '../stores/voltmeter';
import { IconButton } from '../ui/controls';
import { CloseIcon } from '../ui/icons';
import { PROBE_COLORS, ProbeArt, probeTail } from './probe-art';

/** Where the cables leave the instrument, in pixels of the stage. */
const SOCKETS: Record<ProbeColor, Point> = { red: { x: 62, y: 92 }, black: { x: 38, y: 92 } };
const REACH = 22;

/** Two decimals like on a real instrument; a tiny rest never shows as "-0.00". */
export const voltText = (volts: number): string => `${(Math.abs(volts) < 0.005 ? 0 : volts).toFixed(2)} V`;

/** Large enough to grab. */
const PROBE_SCALE = 1.5;

/** The legs and holes a probe can touch. */
function placesOf(circuit: Circuit): (Point & { end: WireEnd })[] {
  const covered = coveredHoles(circuit);
  return circuit.parts.flatMap((part) =>
    pinsOf(part)
      .filter((pin) => !covered.has(`${part.id}:${pin.id}`))
      .map((pin) => ({ ...pinPosition(part, pin.id), end: { part: part.id, pin: pin.id } })),
  );
}

/** The two probes and their cables; part of the drawing of the circuit. */
export function VoltmeterProbes({ circuit, view }: { circuit: Circuit; view: Viewport }) {
  const { t } = useTranslation();
  const probes = useVoltmeter((state) => state.probes);
  const drag = useRef<{ color: ProbeColor; dx: number; dy: number } | null>(null);
  if (!probes) return null;

  const pointOf = (event: PointerEvent<SVGGElement>): Point => {
    const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect();
    return toCircuit(view, { x: event.clientX - box.x, y: event.clientY - box.y });
  };
  const onKeyDown = (color: ProbeColor) => (event: KeyboardEvent) => {
    const way = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key];
    if (!way) return;
    event.preventDefault();
    const from = probes[color];
    // The nearest place in the direction of the arrow.
    const next = placesOf(circuit)
      .map((place) => {
        const [dx, dy] = [place.x - from.x, place.y - from.y];
        const ahead = dx * way[0]! + dy * way[1]!;
        const aside = Math.abs(dx * way[1]!) + Math.abs(dy * way[0]!);
        return { place, ahead, cost: ahead + 3 * aside };
      })
      .filter(({ ahead }) => ahead > 1)
      .sort((a, b) => a.cost - b.cost)[0];
    if (next) moveProbe(color, next.place);
  };

  return (['black', 'red'] as const).map((color) => {
    const place = probes[color];
    const start = toCircuit(view, SOCKETS[color]);
    const end = probeTail(color, place, PROBE_SCALE);
    const [face, edge] = PROBE_COLORS[color];
    const cable = `M${start.x} ${start.y}C${start.x} ${start.y + 90} ${end.x + (color === 'red' ? 74 : -74)} ${end.y - 130} ${end.x} ${end.y}`;
    return (
      <g key={color}>
        <g fill="none" strokeLinecap="round" pointerEvents="none">
          <path d={cable} stroke={edge} strokeWidth="8" />
          <path d={cable} stroke={face} strokeWidth="5" />
        </g>
        {place.end && (
          <circle cx={place.x} cy={place.y} r="10" fill="none" stroke={face} strokeWidth="3.500" pointerEvents="none" />
        )}
        <g
          className="probe"
          data-probe={color}
          transform={`translate(${place.x} ${place.y})`}
          role="button"
          tabIndex={0}
          aria-label={t(`voltmeter.${color}`, {
            place: place.end ? endName(t, circuit, place.end) : t('voltmeter.nowhere'),
          })}
          onKeyDown={onKeyDown(color)}
          onPointerDown={(event) => {
            event.stopPropagation();
            if (event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            const at = pointOf(event);
            drag.current = { color, dx: place.x - at.x, dy: place.y - at.y };
          }}
          onPointerMove={(event) => {
            if (drag.current?.color !== color) return;
            const at = pointOf(event);
            const tip = { x: at.x + drag.current.dx, y: at.y + drag.current.dy };
            const end = hitEnd(circuit, tip, REACH)?.under ?? null;
            const part = end && circuit.parts.find((item) => item.id === end.part);
            moveProbe(color, { ...(part ? pinPosition(part, end.pin) : tip), end });
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          <g transform={`scale(${PROBE_SCALE})`}>
            <ProbeArt color={color} />
            <rect
              x="-16"
              y="-122"
              width="32"
              height="126"
              fill="transparent"
              transform={`rotate(${color === 'red' ? 32 : -32})`}
            />
          </g>
        </g>
      </g>
    );
  });
}

/** The instrument with its big numbers. */
export function VoltmeterPanel({ circuit }: { circuit: Circuit }) {
  const { t } = useTranslation();
  const { probes, volts } = useVoltmeter();
  const running = useSimulation((state) => state.state === 'running');
  if (!probes) return null;
  const name = (color: ProbeColor) => {
    const { end } = probes[color];
    return end ? endName(t, circuit, end) : '–';
  };
  const joined = probes.red.end && probes.black.end ? volts : null;
  return (
    <section className="voltmeter" aria-label={t('voltmeter.name')}>
      <output className={running && typeof joined === 'number' ? 'digits' : 'digits words'} aria-live="off">
        {!running
          ? t('voltmeter.start')
          : joined === undefined
            ? '…'
            : joined === null
              ? t('voltmeter.open')
              : voltText(joined)}
      </output>
      <p>
        <i className="red" /> <span className="ellipsis">{name('red')}</span>
        <i className="black" /> <span className="ellipsis">{name('black')}</span>
      </p>
      <IconButton kind="plain" label={t('voltmeter.away')} onClick={putVoltmeterAway}>
        <CloseIcon size={16} />
      </IconButton>
    </section>
  );
}
