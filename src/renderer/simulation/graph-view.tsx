import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { GRAPH_TIME, scaleOf, valueAt, type Series } from '@shared/graph';
import { graphs, useGraph, type GraphSource } from '../stores/graph';

/** Colour and form of the lines; both differ, so colours are never needed to tell them apart. */
const LINES = [
  { color: '#3987e5', dash: undefined },
  { color: '#d95926', dash: '9 5' },
  { color: '#199e70', dash: '2 4' },
  { color: '#c98500', dash: '14 4 2 4' },
  { color: '#d55181', dash: '5 3' },
  { color: '#9085e9', dash: '16 6' },
];
const REFRESH = 80;
const EDGE = { left: 52, right: 10, top: 10, bottom: 22 };

const short = (value: number) => String(Number(value.toPrecision(5)));

interface Shown {
  series: Series;
  color: string;
  dash: string | undefined;
}

/** The numbers a program sends, as lines over the last 30 seconds. */
export function GraphView({ source, empty, connected }: { source: GraphSource; empty: string; connected: boolean }) {
  const { t } = useTranslation();
  const { held, chosen } = useGraph();
  const [live, setLive] = useState(() => graphs[source].copy());
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [hover, setHover] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  /** A line keeps its colour while others come and go. */
  const slots = useRef(new Map<string, number>());

  useEffect(() => {
    if (held) return;
    slots.current.clear();
    const look = () => {
      // Time goes on while a connected board is silent; the simulation has its own clock.
      if (source === 'board' && connected && graphs.board.now > 0) graphs.board.move(performance.now());
      setLive(graphs[source].copy());
    };
    look();
    const timer = setInterval(look, REFRESH);
    return () => clearInterval(timer);
  }, [source, held, connected]);
  useEffect(() => {
    const element = svg.current!;
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, []);

  const { now, series } = held ?? live;
  const isVariable = (key: string) => key.startsWith('$');
  const written = series.some(({ key }) => !isVariable(key));
  // Variables are drawn by themselves only when the program sends nothing.
  const wanted = series.filter(({ key }) => chosen[key] ?? (!isVariable(key) || !written));
  const shown: Shown[] = wanted.slice(0, LINES.length).map((item) => ({ series: item, ...LINES[0]! }));
  for (const key of [...slots.current.keys()])
    if (!shown.some((item) => item.series.key === key)) slots.current.delete(key);
  for (const item of shown) {
    let slot = slots.current.get(item.series.key);
    if (slot === undefined) {
      const taken = new Set(slots.current.values());
      slot = LINES.findIndex((_, index) => !taken.has(index));
      slots.current.set(item.series.key, slot);
    }
    Object.assign(item, LINES[slot]);
  }

  const ticks = useMemo(() => {
    const points = shown.flatMap((item) => item.series.points);
    return scaleOf(Math.min(...points.map((point) => point.low)), Math.max(...points.map((point) => point.high)));
  }, [shown]);

  const plot = {
    width: Math.max(0, size.width - EDGE.left - EDGE.right),
    height: Math.max(0, size.height - EDGE.top - EDGE.bottom),
  };
  const [bottom, top] = [ticks[0]!, ticks.at(-1)!];
  const x = (time: number) => EDGE.left + (1 - (now - time) / GRAPH_TIME) * plot.width;
  const y = (value: number) => EDGE.top + (1 - (value - bottom) / (top - bottom)) * plot.height;
  const pathOf = ({ points }: Series) => {
    let path = '';
    for (const { time, low, high, last } of points) {
      const at = x(time).toFixed(1);
      path += `${path ? 'L' : 'M'}${at} ${y(low === last ? high : low).toFixed(1)}`;
      if (low !== high) path += `L${at} ${y(low === last ? low : high).toFixed(1)}L${at} ${y(last).toFixed(1)}`;
    }
    // The last value holds until something new comes.
    return points.length > 0 ? `${path}L${x(now).toFixed(1)} ${y(points.at(-1)!.last).toFixed(1)}` : '';
  };

  const hoverTime = hover === null ? null : now - (1 - (hover - EDGE.left) / plot.width) * GRAPH_TIME;
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const at = event.clientX - event.currentTarget.getBoundingClientRect().x;
    setHover(at >= EDGE.left && at <= size.width - EDGE.right ? at : null);
  };
  const nameOf = (key: string) => (key.startsWith('#') ? t('graph.value', { number: key.slice(1) }) : key.slice(1));

  return (
    <div className="graph">
      <svg
        ref={svg}
        role="img"
        aria-label={t('graph.label', { count: shown.length })}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setHover(null)}
      >
        {size.width > 0 && shown.length > 0 && (
          <>
            <defs>
              <clipPath id="graph-area">
                <rect x={EDGE.left} y={EDGE.top - 3} width={plot.width} height={plot.height + 6} />
              </clipPath>
            </defs>
            {ticks.map((value) => (
              <g key={value}>
                <path className="graph-line" d={`M${EDGE.left} ${y(value)}H${size.width - EDGE.right}`} />
                <text x={EDGE.left - 8} y={y(value) + 4} textAnchor="end">
                  {short(value)}
                </text>
              </g>
            ))}
            {[30, 20, 10, 0].map((seconds) => (
              <text
                key={seconds}
                x={x(now - seconds * 1000)}
                y={size.height - 5}
                textAnchor={seconds === 0 ? 'end' : seconds === 30 ? 'start' : 'middle'}
              >
                {seconds === 0 ? t('graph.now') : t('graph.seconds', { number: -seconds })}
              </text>
            ))}
            <g clipPath="url(#graph-area)">
              {shown.map(({ series: item, color, dash }) => (
                <path
                  key={item.key}
                  data-line={item.key}
                  d={pathOf(item)}
                  fill="none"
                  stroke={color}
                  strokeWidth="2.4"
                  strokeDasharray={dash}
                  strokeLinejoin="round"
                />
              ))}
            </g>
            {hover !== null && <path className="graph-cursor" d={`M${hover} ${EDGE.top}V${EDGE.top + plot.height}`} />}
          </>
        )}
      </svg>
      {series.length === 0 ? (
        <p>{empty}</p>
      ) : (
        <ul aria-label={t('graph.lines')}>
          {series.map((item) => {
            const mine = shown.find((entry) => entry.series.key === item.key);
            const value = hoverTime === null ? item.points.at(-1)?.last : valueAt(item, hoverTime);
            return (
              <li key={item.key}>
                <button
                  type="button"
                  aria-pressed={mine !== undefined}
                  disabled={!mine && shown.length >= LINES.length}
                  title={t(mine ? 'graph.hide' : 'graph.show')}
                  onClick={() => useGraph.setState({ chosen: { ...chosen, [item.key]: !mine } })}
                >
                  <svg width="26" height="8" aria-hidden="true">
                    <path
                      d="M1 4H25"
                      stroke={mine?.color ?? '#8b93ad'}
                      strokeWidth="3"
                      strokeDasharray={mine ? mine.dash : '1 5'}
                    />
                  </svg>
                  <span className="ellipsis">{nameOf(item.key)}</span>
                  {value !== undefined && value !== null && <b>{short(value)}</b>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
