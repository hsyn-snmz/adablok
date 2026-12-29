import { memo, useEffect, useMemo, useState } from 'react';
import { PartArtView } from '@parts/art-registry';
import type { LiveState } from '@parts/art-types';
import { wirePath } from '@parts/common/wire';
import { pinPosition, type Point } from '@shared/circuit/geometry';
import type { Circuit } from '@shared/project-schema';
import { PROBE_COLORS, ProbeArt, probeTail } from '../simulation/probe-art';
import { CircuitPicture } from '../circuit/circuit-picture';
import { circuitOf, wirePathsOf, type PageDef, type Scene } from './pages';

const FRAME = 45;

/** Seconds since the scene began. Stands still while the picture is paused. */
export function useSceneTime(playing: boolean, scene: number, length: number, onEnd: () => void): number {
  const [now, setNow] = useState({ scene, time: 0 });
  // A picture that does not move shows the scene when most of it has happened.
  const time = now.scene === scene ? now.time : playing ? 0 : length * 0.8;
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let sum = 0;
    const timer = setInterval(() => {
      const next = performance.now();
      sum += Math.min(0.2, (next - last) / 1000);
      last = next;
      if (sum >= length) onEnd();
      else setNow({ scene, time: sum });
    }, FRAME);
    return () => clearInterval(timer);
  }, [playing, scene, length, onEnd]);
  return time;
}

const at = <T,>(value: T | ((time: number) => T) | undefined, time: number): T | undefined =>
  typeof value === 'function' ? (value as (time: number) => T)(time) : value;

/** Sound that goes from the sensor to a thing and back again. */
function Echo({ circuit, distance, time }: { circuit: Circuit; distance: number; time: number }) {
  const sensor = circuit.parts.find((part) => part.type === 'hcsr04')!;
  const x = sensor.x + 30;
  const top = sensor.y - 212;
  const wall = top - 20 - distance * 3;
  const way = (time * 0.8) % 1;
  const away = way < 0.5;
  const share = away ? way * 2 : 2 - way * 2;
  const y = top + (wall + 14 - top) * share;
  const place = x + (away ? -96 : 96) * (1 - share);
  const bend = away ? -14 : 14;
  return (
    <g>
      <rect x={x - 120} y={wall - 34} width="240" height="38" rx="8" fill="#B98149" stroke="#7E5426" strokeWidth="2" />
      <path d={`M${x - 108} ${wall - 22}H${x + 108}`} stroke="#E0B57F" strokeWidth="5" strokeLinecap="round" />
      <g fill="none" stroke={away ? '#0b66e4' : '#0f8a4c'} strokeWidth="6" strokeLinecap="round">
        <path d={`M${place - 34} ${y}q34 ${bend} 68 0`} />
        <path d={`M${place - 22} ${y - bend}q22 ${bend * 0.8} 44 0`} opacity=".6" />
      </g>
    </g>
  );
}

const cable = (from: Point, to: Point): string =>
  `M${from.x} ${from.y}C${from.x} ${from.y + 60} ${to.x} ${to.y - 60} ${to.x} ${to.y}`;

/** The instrument with its reading. */
function Voltmeter({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="186" height="78" rx="14" fill="#F3B400" stroke="#A97B00" strokeWidth="2" />
      <rect x="10" y="10" width="166" height="46" rx="8" fill="#CFE0BD" stroke="#8FA17C" />
      <text x="166" y="44" textAnchor="end" fontSize="31" fontWeight="600" fill="#17230F">
        {text}
      </text>
      <circle cx="26" cy="67" r="6" fill="#343A46" />
      <circle cx="48" cy="67" r="6" fill="#D9362B" />
    </g>
  );
}

function Tag({ x, y, text }: { x: number; y: number; text: string }) {
  const color = text === '+' ? '#d9362b' : '#343a46';
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="13" fill={color} stroke="#fff" strokeWidth="2" />
      <text y="6" textAnchor="middle" fontSize="18" fontWeight="600" fill="#fff">
        {text}
      </text>
    </g>
  );
}

export const SceneView = memo(function SceneView({ page, scene, time }: { page: PageDef; scene: Scene; time: number }) {
  const name = scene.circuit ?? page.circuit ?? page.example!;
  const full = useMemo(() => {
    const { parts, wires } = circuitOf(name);
    return {
      parts: parts.map((part) =>
        scene.props?.[part.id] ? { ...part, props: { ...part.props, ...scene.props[part.id] } } : part,
      ),
      wires,
    };
  }, [name, scene]);
  const paths = useMemo(() => wirePathsOf(name), [name]);
  const shown = useMemo(() => {
    const visible = ({ id }: { id: string }) => id !== scene.mirrored && (scene.only?.includes(id) ?? true);
    return { parts: full.parts.filter(visible), wires: full.wires.filter(visible) };
  }, [full, scene]);
  const live = scene.states?.(time);
  const states = useMemo(() => new Map<string, LiveState>(Object.entries(live ?? {})), [live]);
  const mirrored = full.parts.find((part) => part.id === scene.mirrored);
  const place = (end: string) => {
    const [id, pin] = end.split('.') as [string, string];
    const part = full.parts.find((item) => item.id === id);
    return part && shown.parts.concat(mirrored ?? []).includes(part) ? pinPosition(part, pin) : undefined;
  };
  const meter = { x: full.parts[0]!.x + 134, y: 66 };
  const dots = (wires: string[] | undefined, kind: string) =>
    (wires ?? []).map((item) => {
      const points = paths.get(item.replace('-', ''));
      if (!points) return null;
      return (
        <path
          key={kind + item}
          className={`flow ${kind}`}
          d={wirePath(item.startsWith('-') ? points.toReversed() : points)}
        />
      );
    });
  return (
    <svg viewBox={(scene.view ?? page.view).join(' ')} aria-hidden="true">
      <CircuitPicture circuit={shown} states={states} wirePaths={paths} />
      {mirrored && (
        // Turned around the middle of its two legs, so each leg stands in the hole of the other one.
        <g transform={`translate(${mirrored.x + 40} ${mirrored.y}) scale(-1 1)`}>
          <PartArtView type={mirrored.type} props={mirrored.props} />
        </g>
      )}
      {dots(at(scene.current, time), 'current')}
      {dots(at(scene.signal, time), 'signal')}
      {scene.echo && <Echo circuit={full} distance={scene.echo(time)} time={time} />}
      {(scene.rings ?? []).map((end) => {
        const point = place(end);
        return point && <circle key={end} className="pin-ring" cx={point.x} cy={point.y} r="12" />;
      })}
      {scene.probes && (
        <>
          {(['black', 'red'] as const).map((color) => {
            const point = place(scene.probes![color]);
            return (
              point && (
                <g key={color}>
                  <path
                    d={cable({ x: meter.x + (color === 'red' ? 48 : 26), y: meter.y + 70 }, probeTail(color, point))}
                    fill="none"
                    stroke={PROBE_COLORS[color][0]}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <g transform={`translate(${point.x} ${point.y})`}>
                    <ProbeArt color={color} />
                  </g>
                </g>
              )
            );
          })}
          <Voltmeter {...meter} text={at(scene.probes.text, time)!} />
        </>
      )}
      {(page.tags ?? []).map(([end, text, dx, dy]) => {
        const point = place(end);
        const swapped = mirrored && end.startsWith(`${mirrored.id}.`);
        const sign = text === '+' ? '−' : '+';
        return point && <Tag key={end} x={point.x + dx} y={point.y + dy} text={swapped ? sign : text} />;
      })}
    </svg>
  );
});
