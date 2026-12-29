import { useEffect, useMemo, useRef, useState } from 'react';
import type { LiveState } from '@parts/art-types';
import { CircuitPicture } from '@renderer/circuit/circuit-picture';
import type { FromWorker, ToWorker } from '@simulation/protocol';
import type { Circuit } from '@shared/project-schema';
import project from '@examples/parkingLights.json';
import program from './programs/parkingLights.en.json';
import { FAR, toneOf, UNIT } from './distance';
import { DOWNLOAD, REPOSITORY } from './frame';
import type { Stage } from './stage';
import type { Texts } from './texts';

const circuit = { parts: project.parts, wires: project.wires } as unknown as Circuit;
const VIEW = { x: -40, y: -300, width: 760, height: 1206 };
/** The middle of the two eyes of the distance sensor, in circuit units. */
const EYE = { x: 505, y: 46 };
const NO_STATES: ReadonlyMap<string, LiveState> = new Map();

interface Hand {
  x: number;
  y: number;
}
/** While nobody moves the mouse, a hand of its own comes and goes. */
const ownHand = (time: number): Hand => ({
  x: EYE.x + 40 * Math.sin(time * 0.7),
  y: EYE.y - 40 - 240 * (0.5 + 0.5 * Math.cos(time * 0.9)),
});
const distanceOf = ({ x, y }: Hand) => Math.max(2, Math.min(FAR, Math.round(Math.hypot(x - EYE.x, y - EYE.y) / UNIT)));

const lightOf = (states: ReadonlyMap<string, LiveState>, part: string) =>
  Math.min(1, Number(states.get(part)?.['brightness'] ?? 0));

/** The 3D picture is for windows with a mouse and enough room; everybody else keeps the drawing. */
const wantsStage = () =>
  matchMedia('(hover: hover) and (width > 940px)').matches &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches &&
  (navigator as { connection?: { saveData?: boolean } }).connection?.saveData !== true &&
  document.createElement('canvas').getContext('webgl2') !== null;

export function Hero({ text }: { text: Texts['hero'] }) {
  const section = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [states, setStates] = useState(NO_STATES);
  const [hand, setHand] = useState<Hand>(() => ownHand(0));
  const [used, setUsed] = useState(false);
  const stand = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  /** `ready`: it lies over the drawing. */
  const [three, setThree] = useState<'no' | 'ready'>('no');

  const unit = useRef(text.unit);
  useEffect(() => void (unit.current = text.unit), [text]);

  useEffect(() => {
    const worker = new Worker(new URL('../src/simulation/worker.ts', import.meta.url), { type: 'module' });
    let latest = NO_STATES;
    let stage: Stage | null = null;
    let gone = false;
    const tell = (message: ToWorker) => worker.postMessage(message);
    worker.addEventListener('message', ({ data }: MessageEvent<FromWorker>) => {
      if (data.type !== 'frame') return;
      latest = new Map(Object.entries(data.parts));
      for (const lamp of ['red', 'yellow', 'green'])
        section.current!.style.setProperty(`--${lamp}`, String(lightOf(latest, lamp)));
      if (stage) stage.setStates(latest);
      else setStates(latest);
    });
    tell({
      type: 'start',
      hex: program.result.hex,
      circuit,
      marks: [],
      blocks: [],
      idle: [],
      waits: program.result.debug.waits,
      variables: [],
      slow: false,
      probes: null,
    });
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = true;
    let pointer: Hand | null = null;
    /** The mouse in the window, for the 3D picture. */
    let mouse: Hand | null = null;
    let movedAt = -Infinity;
    let told = 0;
    let frame = 0;
    const move = (event: PointerEvent) => {
      mouse = { x: event.clientX, y: event.clientY };
      movedAt = performance.now();
      if (stage) return;
      const matrix = svg.current?.getScreenCTM();
      if (!matrix || !seen) return;
      const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      // Only what is in front of the sensor counts.
      pointer = y < EYE.y + 30 && Math.hypot(x - EYE.x, y - EYE.y) < FAR * UNIT ? { x, y } : null;
      if (pointer && distanceOf(pointer) <= 20) setUsed(true);
    };
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      if (!seen) return;
      if (stage) {
        const active = now - movedAt < 6000;
        const distance = stage.step(now, active ? mouse : null);
        if (distance === told) return;
        label.current!.textContent = `${distance} ${unit.current}`;
        label.current!.style.color = toneOf(distance);
        if (active && distance <= 20) setUsed(true);
        return tell({ type: 'control', part: 'eye', id: 'distance', value: (told = distance) });
      }
      const next = pointer && now - movedAt < 6000 ? pointer : ownHand(calm ? 1.6 : now / 1000);
      setHand(next);
      const distance = distanceOf(next);
      if (distance !== told) tell({ type: 'control', part: 'eye', id: 'distance', value: (told = distance) });
    };
    frame = requestAnimationFrame(step);
    const backToDrawing = () => {
      stage?.dispose();
      stage = null;
      setThree('no');
    };
    if (wantsStage())
      void Promise.all([import('./stage'), document.fonts.load('600 17px "Lexend Variable"')])
        .then(([{ openStage }]) => {
          if (gone) return;
          stage = openStage(stand.current!, label.current!, circuit, backToDrawing);
          // Without a graphics card the drawing is the better picture.
          if (stage.tooSlow) return backToDrawing();
          stage.setStates(latest);
          told = 0;
          setThree('ready');
        })
        .catch((reason: unknown) => {
          console.warn(reason);
          backToDrawing();
        });
    const slowness = setInterval(() => stage?.tooSlow && backToDrawing(), 2000);
    // The computer of the reader rests while the circuit is out of sight.
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry!.isIntersecting === seen) return;
      seen = entry!.isIntersecting;
      tell({ type: seen ? 'resume' : 'pause' });
    });
    watcher.observe(section.current!);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', move);
    return () => {
      gone = true;
      clearInterval(slowness);
      stage?.dispose();
      cancelAnimationFrame(frame);
      watcher.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', move);
      worker.terminate();
    };
  }, []);

  const picture = useMemo(() => <CircuitPicture circuit={circuit} states={states} />, [states]);
  const distance = distanceOf(hand);
  const way = Math.hypot(hand.x - EYE.x, hand.y - EYE.y);
  const angle = (Math.atan2(hand.y - EYE.y, hand.x - EYE.x) * 180) / Math.PI;
  const tone = toneOf(distance);
  return (
    <section ref={section} className="s-hero">
      <div className="s-aura" aria-hidden="true">
        <i className="green" />
        <i className="yellow" />
        <i className="red" />
      </div>
      <div className="s-words">
        <h1>
          {text.title.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p>{text.text}</p>
        <div className="s-actions">
          <a className="s-button" href={DOWNLOAD}>
            {text.download}
          </a>
          <a className="s-button quiet" href={REPOSITORY}>
            {text.source}
          </a>
        </div>
        <p className="s-small">
          {text.size}
          <span className="s-phone">. {text.phone}</span>
        </p>
      </div>
      <figure className={three === 'ready' ? 's-bench three' : 's-bench'}>
        <div ref={stand} className="s-stand" aria-hidden="true">
          <span ref={label} />
        </div>
        <svg ref={svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} aria-label={text.live} role="img">
          {picture}
          <g
            transform={`translate(${EYE.x} ${EYE.y}) rotate(${angle})`}
            fill="none"
            stroke={tone}
            strokeLinecap="round"
          >
            {Array.from({ length: Math.floor(way / 34) }, (_, index) => {
              const at = 26 + index * 34;
              const wide = 14 + at * 0.12;
              return (
                <path
                  key={index}
                  className="s-echo"
                  style={{ animationDelay: `${index * 0.09}s` }}
                  d={`M${at} ${-wide}Q${at + 12} 0 ${at} ${wide}`}
                  strokeWidth="5"
                />
              );
            })}
          </g>
          <g transform={`translate(${hand.x} ${hand.y})`}>
            <circle r="17" fill={tone} opacity=".25" />
            <circle r="8" fill={tone} />
            <g transform={`translate(${hand.x > 560 ? -132 : 24} -22)`}>
              <rect width="108" height="44" rx="22" fill="#0d1122" stroke={tone} strokeWidth="2.5" />
              <text x="54" y="30" textAnchor="middle" fontSize="23" fontWeight="600" fill="#fff">
                {distance} {text.unit}
              </text>
            </g>
          </g>
        </svg>
        <figcaption>
          <b className={used ? 'done' : undefined}>
            <span className="s-mouse">{text.hint}</span>
            <span className="s-finger">{text.touch}</span>
          </b>
          {text.live}
        </figcaption>
      </figure>
    </section>
  );
}
