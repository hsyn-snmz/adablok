import { useId, type CSSProperties } from 'react';
import { WireArt, wirePath, type Point } from '@parts/common/wire';
import { LedArt } from '@parts/led/art';
import { ResistorArt } from '@parts/resistor/art';
import { UnoArt } from '@parts/uno/art';

const LED = { x: 236, y: -150, scale: 1.6 };
/** The cables in the order in which they reach the board. The first three come from outside the picture. */
const CABLES: { color: string; points: [number, number][] }[] = [
  {
    color: '#2B66E0',
    points: [
      [1500, -30],
      [360, -30],
      [360, 20],
    ],
  },
  {
    color: '#D9362B',
    points: [
      [-1000, 455],
      [300, 455],
      [300, 400],
    ],
  },
  {
    color: '#0F9A82',
    points: [
      [1500, 455],
      [400, 455],
      [400, 400],
    ],
  },
  {
    color: '#343A46',
    points: [
      [LED.x, LED.y],
      [LED.x, -95],
      [150, -95],
    ],
  },
  {
    color: '#343A46',
    points: [
      [50, -95],
      [50, -35],
      [208, -35],
      [208, 20],
    ],
  },
  {
    color: '#C84B05',
    points: [
      [LED.x + 40 * LED.scale, LED.y],
      [LED.x + 40 * LED.scale, -65],
      [228, -65],
      [228, 20],
    ],
  },
];
const STEP = 0.2;
const FIRST = 0.15;
/** Seconds until the last cable is plugged in. */
const PLUGGED = FIRST + STEP * (CABLES.length - 1) + 0.5;

/** A cable that grows from its first end to its last. */
function Cable({
  points,
  color,
  delay,
  spark,
}: {
  points: Point[];
  color: string;
  /** Null when the cable is plugged in from the beginning. */
  delay: number | null;
  spark: boolean;
}) {
  const mask = useId();
  if (delay === null) return <WireArt points={points} color={color} />;
  return (
    <>
      <mask id={mask} maskUnits="userSpaceOnUse" x="-1100" y="-500" width="2700" height="1100">
        <path className="cable-growth" d={wirePath(points)} pathLength={1} style={{ animationDelay: `${delay}s` }} />
      </mask>
      <g mask={`url(#${mask})`}>
        <WireArt points={points} color={color} />
      </g>
      {spark && (
        <path
          className="cable-spark"
          d={wirePath(points)}
          pathLength={1}
          style={{ animationDelay: `${delay + 0.35}s` }}
        />
      )}
    </>
  );
}

interface CableArtProps {
  /** The LED goes on, as soon as the last cable is plugged in. */
  light?: boolean;
  /** All cables are plugged in from the beginning. */
  plugged?: boolean;
  /** Something runs through each cable to the board. */
  sparks?: boolean;
}

/** Cables reach for the board one after the other. */
export function CableArt({ light = false, plugged = false, sparks = false }: CableArtProps) {
  const place = `translate(${LED.x} ${LED.y}) scale(${LED.scale})`;
  return (
    <svg className="cable-art" viewBox="-110 -400 710 890" aria-hidden="true">
      <UnoArt />
      <g transform="translate(50 -95)">
        <ResistorArt />
      </g>
      {CABLES.map(({ points, color }, index) => (
        <Cable
          key={index}
          color={color}
          points={points.map(([x, y]) => ({ x, y }))}
          delay={plugged ? null : FIRST + STEP * index}
          spark={sparks}
        />
      ))}
      <g transform={place}>
        <LedArt />
      </g>
      {light && (
        <g
          className="cable-light"
          style={{ '--plugged': `${plugged ? 0 : PLUGGED}s` } as CSSProperties}
          transform={place}
        >
          <LedArt brightness={1} />
        </g>
      )}
    </svg>
  );
}
