import type { ReactNode } from 'react';

const BOARDS = {
  blue: { face: '#1F62B5', edge: '#123D75', light: '#6FA8EA' },
  green: { face: '#1D8A55', edge: '#0E5231', light: '#74CDA0' },
  red: { face: '#C9322C', edge: '#7E1714', light: '#F08D85' },
  black: { face: '#2B313B', edge: '#12151A', light: '#6B7482' },
};
export type BoardColor = keyof typeof BOARDS;

/** A circuit board with holes in its corners. */
export function Pcb({
  x,
  y,
  width,
  height,
  color = 'blue',
  holes = [],
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  color?: BoardColor;
  holes?: [x: number, y: number][];
}) {
  const { face, edge, light } = BOARDS[color];
  return (
    <g>
      <rect x={x + 3} y={y + 7} width={width} height={height} rx="7" fill="#1F2438" opacity=".22" />
      <rect x={x} y={y + 3} width={width} height={height} rx="7" fill={edge} />
      <rect x={x} y={y} width={width} height={height} rx="7" fill={face} />
      <path
        d={`M${x + 1.5} ${y + height - 7}V${y + 8}Q${x + 1.5} ${y + 1.5} ${x + 8} ${y + 1.5}H${x + width - 8}`}
        fill="none"
        stroke={light}
        strokeWidth="1.6"
        opacity=".7"
      />
      {holes.map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="9.5" fill={edge} />
          <circle cx={cx} cy={cy} r="7.5" fill="#E9EAF4" />
        </g>
      ))}
    </g>
  );
}

/** Straight metal pins in a black strip. The ends are at `y`; the strip is on the side of the board. */
export function PinStrip({ pins, y = 0, up = false }: { pins: number[]; y?: number; up?: boolean }) {
  const first = pins[0]!;
  const width = pins.at(-1)! - first + 18;
  const side = up ? 1 : -1;
  const strip = up ? y + 14 : y - 30;
  return (
    <g>
      {pins.map((x) => (
        <rect
          key={x}
          x={x - 3}
          y={up ? y - 3 : y - 16}
          width="6"
          height="19"
          rx="2"
          fill="url(#art-metalH)"
          stroke="#69727B"
          strokeWidth=".7"
        />
      ))}
      <rect x={first - 9} y={strip} width={width} height="16" rx="2.5" fill="url(#art-hdr)" />
      {pins.map((x) => (
        <rect
          key={x}
          x={x - 3}
          y={strip + 5}
          width="6"
          height="6"
          rx="1"
          fill="#D9B45B"
          transform={`translate(0 ${side * 0.5})`}
        />
      ))}
    </g>
  );
}

/** Names printed next to the pins, turned like on real modules when they are long. */
export function PinNames({
  names,
  pins,
  y,
  color = '#fff',
}: {
  names: string[];
  pins: number[];
  y: number;
  color?: string;
}) {
  return (
    <g fill={color} fontFamily="'Lexend Variable', sans-serif" fontWeight="600" fontSize="11">
      {names.map((name, index) => (
        <text key={index} transform={`translate(${pins[index]! + 4} ${y}) rotate(-90)`}>
          {name}
        </text>
      ))}
    </g>
  );
}

export function Label({
  x,
  y,
  size = 13,
  color = '#fff',
  children,
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      fill={color}
      fontFamily="'Lexend Variable', sans-serif"
      fontWeight="600"
      fontSize={size}
      textAnchor="middle"
    >
      {children}
    </text>
  );
}

/** A black chip with legs on both sides. */
export function Chip({
  x,
  y,
  width,
  height,
  legs = 4,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  legs?: number;
}) {
  const step = width / legs;
  return (
    <g>
      {Array.from({ length: legs }, (_, index) => (
        <rect
          key={index}
          x={x + step * (index + 0.5) - 2.5}
          y={y - 5}
          width="5"
          height={height + 10}
          rx="1.5"
          fill="#C3CAD1"
          stroke="#7F8991"
          strokeWidth=".6"
        />
      ))}
      <rect x={x} y={y} width={width} height={height} rx="3" fill="url(#art-chip)" />
      <circle cx={x + 7} cy={y + height - 7} r="2.4" fill="#0F1216" />
    </g>
  );
}

/** The blue box with a brass screw that sets the sensitivity. */
export function Trimmer({ x, y, size = 40 }: { x: number; y: number; size?: number }) {
  const middle = size / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={size} height={size} rx="3" fill="#2F78D8" stroke="#1B4C92" />
      <path d={`M2 ${size - 4}V2H${size - 4}`} fill="none" stroke="#9CC6FA" strokeWidth="1.5" opacity=".8" />
      <circle cx={middle} cy={middle} r={size * 0.3} fill="#EDEFF2" stroke="#8D97A5" />
      <path
        d={`M${middle - size * 0.2} ${middle}H${middle + size * 0.2}M${middle} ${middle - size * 0.2}V${middle + size * 0.2}`}
        stroke="#5B646D"
        strokeWidth="3"
      />
    </g>
  );
}

/** A tiny light on a module. */
export function SmallLight({ x, y, on, color }: { x: number; y: number; on: boolean; color: 'red' | 'green' }) {
  return (
    <g>
      <rect x={x - 7} y={y - 4.5} width="14" height="9" rx="1.5" fill="#F3EFE2" stroke="#8D8772" strokeWidth=".7" />
      <rect
        x={x - 3.5}
        y={y - 4.5}
        width="7"
        height="9"
        fill={on ? (color === 'red' ? '#FF4B38' : '#36D975') : '#C9C3AC'}
      />
      {on && <circle cx={x} cy={y} r="17" fill={`url(#art-gl_${color})`} />}
    </g>
  );
}

/** Green or blue screw terminals. */
export function Terminal({
  pins,
  y,
  up = false,
  color = 'blue',
}: {
  pins: number[];
  y: number;
  up?: boolean;
  color?: 'blue' | 'green';
}) {
  const half = (pins[1]! - pins[0]!) / 2;
  const x = pins[0]! - half;
  const width = pins.at(-1)! - pins[0]! + 2 * half;
  const top = up ? y - 2 : y - 46;
  const [face, edge, light] = color === 'blue' ? ['#2C7FE0', '#174E92', '#9CC9FA'] : ['#2FA35F', '#17603A', '#97DDB5'];
  return (
    <g>
      <rect x={x} y={top} width={width} height="48" rx="3" fill={face} stroke={edge} />
      <path d={`M${x + 2} ${top + 44}V${top + 2}H${x + width - 3}`} fill="none" stroke={light} strokeWidth="1.6" />
      {pins.map((pin) => (
        <g key={pin}>
          <rect x={pin - 8} y={up ? top - 0.5 : top + 34} width="16" height="13" rx="2" fill="#12151A" />
          <circle cx={pin} cy={up ? top + 30 : top + 17} r="10" fill="url(#art-can)" stroke="#6E7881" />
          <path
            d={`M${pin - 6} ${up ? top + 34 : top + 21}L${pin + 6} ${up ? top + 26 : top + 13}`}
            stroke="#4B535C"
            strokeWidth="3"
          />
        </g>
      ))}
    </g>
  );
}
