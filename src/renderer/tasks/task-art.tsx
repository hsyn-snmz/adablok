import type { ReactNode } from 'react';
import { BreadboardArt } from '@parts/breadboard/art';
import { ButtonArt } from '@parts/button/art';
import { BuzzerArt } from '@parts/buzzer/art';
import { WireArt } from '@parts/common/wire';
import { LedArt, type LedColor } from '@parts/led/art';
import { ResistorArt } from '@parts/resistor/art';
import { RulerArt } from '../library/rulers-view';
import type { TaskId } from '@shared/tasks';

const Led = ({
  x,
  y,
  scale = 1,
  color,
  on,
}: {
  x: number;
  y: number;
  scale?: number;
  color?: LedColor;
  on?: number;
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <LedArt color={color} brightness={on} />
  </g>
);
const Background = ({ color }: { color: string }) => <rect x="-200" y="-200" width="700" height="700" fill={color} />;
const Cable = ({ x, y, color }: { x: number; y: number; color: string }) => (
  <WireArt
    points={[
      { x, y },
      { x, y: y + 300 },
    ]}
    color={color}
  />
);
const Board = ({ children }: { children: ReactNode }) => (
  <>
    <g transform="translate(-105 -106)">
      <BreadboardArt />
    </g>
    {children}
  </>
);
const Note = ({ x, y, color, size = 1 }: { x: number; y: number; color: string; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} fill={color}>
    <ellipse cx="0" cy="38" rx="10" ry="8" transform="rotate(-18 0 38)" />
    <path d="M6 36V0L28 5V15L10 11V36z" />
  </g>
);

const ART: Record<TaskId, ReactNode> = {
  led: (
    <Board>
      <g transform="translate(50 106)">
        <ResistorArt />
      </g>
      <Led x={150} y={126} on={1} />
      <Cable x={50} y={146} color="#343A46" />
      <Cable x={190} y={146} color="#E8670F" />
    </Board>
  ),
  blink: (
    <>
      <Background color="#DDEAFF" />
      <Led x={60} y={126} on={1} />
      <Led x={177} y={126} />
    </>
  ),
  traffic: (
    <Board>
      {(['red', 'yellow', 'green'] as const).map((color, index) => (
        <Led key={color} x={50 + 80 * index} y={126} color={color} />
      ))}
      <Cable x={50} y={146} color="#E8670F" />
      <Cable x={130} y={146} color="#C43B8E" />
      <Cable x={210} y={146} color="#0F9A82" />
    </Board>
  ),
  button: (
    <Board>
      <Led x={170} y={86} on={1} />
      <g transform="translate(40 66)">
        <ButtonArt />
      </g>
      <Cable x={80} y={146} color="#0F9A82" />
      <Cable x={210} y={126} color="#E8670F" />
    </Board>
  ),
  melody: (
    <>
      <Background color="#FFD5E3" />
      <g transform="translate(48 80) scale(.85)">
        <BuzzerArt playing />
      </g>
      <Note x={158} y={42} color="#BF2F72" />
      <Note x={200} y={22} color="#6A48D7" size={0.8} />
      <Note x={233} y={60} color="#1463E0" size={0.95} />
    </>
  ),
  brightness: (
    <>
      <Background color="#FFEEC4" />
      <Led x={38} y={126} color="yellow" on={0.2} />
      <Led x={123} y={126} color="yellow" on={0.55} />
      <Led x={208} y={126} color="yellow" on={1} />
    </>
  ),
  night: (
    <>
      <Background color="#1E2654" />
      <g fill="#fff">
        {[
          [25, 28],
          [102, 20],
          [62, 58],
          [42, 104],
          [225, 110],
          [252, 74],
          [192, 36],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="1.8" />
        ))}
      </g>
      <path d="M222 21A26 26 0 1 0 246 60A21 21 0 0 1 222 21z" fill="#FFE59A" />
      <Led x={117} y={126} color="yellow" on={1} />
    </>
  ),
  colors: (
    <>
      <Background color="#171B38" />
      <g style={{ isolation: 'isolate' }}>
        <circle cx="109" cy="54" r="43" fill="#FF2A2A" style={{ mixBlendMode: 'screen' }} />
        <circle cx="163" cy="54" r="43" fill="#2FE57C" style={{ mixBlendMode: 'screen' }} />
        <circle cx="136" cy="96" r="43" fill="#3D6BFF" style={{ mixBlendMode: 'screen' }} />
      </g>
    </>
  ),
  barrier: (
    <>
      <Background color="#CFE8FF" />
      <path d="M-200 101H500V500H-200z" fill="#5C6380" />
      <path d="M8 125H50M80 125H122M152 125H194M224 125H266" stroke="#fff" strokeWidth="4" />
      <rect x="34" y="52" width="28" height="56" rx="4" fill="#2F6FE4" />
      <rect x="36" y="54" width="8" height="52" rx="3" fill="#8DB8FF" />
      <g transform="rotate(-13 48 60)">
        <rect x="46" y="54" width="194" height="13" rx="6.5" fill="#fff" stroke="#9AA6BD" />
        <path d="M70 54h26l-7 13H63zM122 54h26l-7 13h-26zM174 54h26l-7 13h-26z" fill="#E03A32" />
      </g>
      <circle cx="48" cy="60" r="10" fill="#22262D" />
      <circle cx="48" cy="60" r="3.5" fill="#fff" />
    </>
  ),
  thermometer: (
    <>
      <Background color="#FFE2D6" />
      <g stroke="#8D93A6" strokeWidth="2.5">
        <path d="M72 38H82M72 52H82M72 66H82M72 80H82" />
        <path d="M44 29A14 14 0 0 1 72 29V92A22 22 0 1 1 44 92z" fill="#fff" />
      </g>
      <path d="M52 55A6 6 0 0 1 64 55V96A15 15 0 1 1 52 96z" fill="#E03A32" />
      <rect x="109" y="38" width="148" height="70" rx="8" fill="#1D6B4C" />
      <rect x="120" y="48" width="126" height="50" rx="3" fill="#2F63E8" />
      <g className="code-text" fill="#fff" fontSize="14" fontWeight="600">
        <text x="129" y="69">
          {'24.5 °C'}
        </text>
        <text x="129" y="88">
          {'48 %'}
        </text>
      </g>
    </>
  ),
  percent: (
    <>
      <Background color="#DDF2DF" />
      <g transform="translate(36 24)">
        <RulerArt from="993" to="304" share={0.75} />
      </g>
    </>
  ),
};

/** The picture of a task shows its result. The next task gets a tall version of the same picture. */
export function TaskArt({ id, tall = false }: { id: TaskId; tall?: boolean }) {
  return (
    <svg viewBox={tall ? '16 -40 240 250' : '0 0 272 145'} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {tall ? <g transform="rotate(-3 136 80)">{ART[id]}</g> : ART[id]}
    </svg>
  );
}
