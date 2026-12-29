import { memo } from 'react';
import { num, type PartArt } from '../art-types';
import { BoardLeft, BoardLight, Header, LightMarks } from '../common/board-art';

const OUTLINE =
  'M9 0H768Q776 0 779 3L785 9Q788 12 788 18V24L800 36V346L788 360V411Q788 420 779 420H9Q0 420 0 411V9Q0 0 9 0z';
/** Thin copper lines from the pins to the chip. */
const TRACES = [
  ...Array.from({ length: 14 }, (_, i) => {
    const x = i < 6 ? 228 + 20 * i : 360 + 20 * (i - 6);
    const end = 338 + 8 * i;
    return `M${x} 62V${96 + 3 * Math.abs(i - 6)}L${end} ${132 + 2 * Math.abs(i - 6)}V170`;
  }),
  ...Array.from(
    { length: 8 },
    (_, i) => `M${540 + 20 * i} 62V${84 + 5 * i}L${526 + 14 * i} ${100 + 5 * i}H470L448 ${182 + 6 * i}`,
  ),
  ...Array.from({ length: 8 }, (_, i) => `M${400 + 20 * i} 366V${352 - 5 * i}L${352 + 9 * i} ${330 - 3 * i}V292`),
  ...Array.from(
    { length: 8 },
    (_, i) => `M${580 + 20 * i} 366V${346 - 5 * i}L${566 + 14 * i} ${332 - 5 * i}H476L452 ${238 + 5 * i}`,
  ),
  'M78 128H150L176 154V236L204 264H330M78 144H140L160 164V244L196 280H330M100 356H190L214 332V300',
].join('');
const HOLES = [
  [520, 142],
  [520, 350],
  [710, 20],
  [760, 398],
] as const;
const LEGS = Array.from({ length: 14 }, (_, i) => 343 + 7.4 * i);

const Name = ({ x, y, children, end }: { x: number; y: number; children: string; end?: 'start' | 'end' }) => (
  <text x={x} y={y} textAnchor={end ?? 'middle'} fontSize={children.length > 2 ? 13 : 14} fontWeight="600" fill="#fff">
    {children}
  </text>
);

const Board = memo(function Board() {
  return (
    <>
      <path d={OUTLINE} transform="translate(3 9)" fill="#1F2438" opacity="0.22" />
      <path d={OUTLINE} transform="translate(0 4)" fill="#07474E" />
      <path d={OUTLINE} fill="url(#art-pcb)" />
      <path d="M2 408V11Q2 2 11 2H768Q775 2 778 5" fill="none" stroke="#7FD6DC" strokeWidth="1.6" opacity="0.7" />
      <path d={TRACES} fill="none" stroke="#0A6C76" strokeWidth="3" strokeLinejoin="round" opacity="0.7" />
      <path
        d={TRACES}
        transform="translate(-0.8 -0.8)"
        fill="none"
        stroke="#2AA5AE"
        strokeWidth="1"
        strokeLinejoin="round"
        opacity="0.5"
      />
      <BoardLeft />
      {HOLES.map(([x, y]) => (
        <g key={`${x},${y}`}>
          <circle cx={x} cy={y} r="15" fill="#0A6771" />
          <circle cx={x} cy={y} r="12.5" fill="#E9EAF4" />
          <path
            d={`M${x - 11} ${y + 2}A11 11 0 0 1 ${x + 3} ${y - 10.6}`}
            fill="none"
            stroke="#1F2438"
            strokeWidth="2.6"
            opacity="0.28"
          />
        </g>
      ))}
      <LightMarks />
      <text x="612" y="222" textAnchor="middle" fontSize="54" fontWeight="700" fill="#fff">
        MEGA
      </text>
      <text x="612" y="252" textAnchor="middle" fontSize="24" fontWeight="600" fill="#fff">
        2560
      </text>
      <rect x="526" y="164" width="172" height="102" rx="12" fill="none" stroke="#fff" strokeWidth="3" opacity="0.9" />
      {/* The main chip with legs on all four sides. */}
      <rect x="338" y="178" width="116" height="116" rx="4" fill="#1F2438" opacity="0.28" />
      {LEGS.map((at) => (
        <g key={at} fill="#D9DEE3">
          <rect x={at} y="167" width="3.6" height="9" />
          <rect x={at} y="288" width="3.6" height="9" />
          <rect x="331" y={at - 164.8} width="9" height="3.6" />
          <rect x="452" y={at - 164.8} width="9" height="3.6" />
        </g>
      ))}
      <rect x="338" y="174" width="116" height="116" rx="4" fill="url(#art-chip)" />
      <circle cx="350" cy="278" r="4" fill="#0C0E11" />
      <text x="396" y="228" textAnchor="middle" fontSize="15" fontWeight="500" fill="#B8C0CB">
        ATMEGA
      </text>
      <text x="396" y="247" textAnchor="middle" fontSize="15" fontWeight="500" fill="#B8C0CB">
        2560
      </text>
      {[0, 1, 2].flatMap((line) =>
        [486, 504].map((x) => (
          <g key={`${x},${line}`} transform={`translate(${x} ${182 + 18 * line})`}>
            <rect width="18" height="18" fill="#1B1E24" stroke="#3B414B" strokeWidth="1" />
            <circle cx="9" cy="9" r="4.2" fill="#D8B55B" />
            <circle cx="8" cy="8" r="1.6" fill="#FFF1C4" />
          </g>
        )),
      )}
      <Header x={138} y={10} count={10} />
      <Header x={350} y={10} count={8} />
      <Header x={530} y={10} count={8} />
      <Header x={210} y={390} count={8} />
      <Header x={390} y={390} count={8} />
      <Header x={570} y={390} count={8} />
      <Header x={730} y={10} count={2} rows={18} />
      {['SCL', 'SDA', 'AREF', 'GND'].map((name, i) => (
        <text
          key={name}
          transform={`translate(${143 + 20 * i} 36) rotate(90)`}
          fontSize="13"
          fontWeight="600"
          fill="#fff"
        >
          {name}
        </text>
      ))}
      {[13, 12, 11, 10, 9, 8].map((pin, i) => (
        <Name key={pin} x={228 + 20 * i} y={50}>
          {String(pin)}
        </Name>
      ))}
      {[7, 6, 5, 4, 3, 2, 1, 0].map((pin, i) => (
        <Name key={pin} x={360 + 20 * i} y={50}>
          {String(pin)}
        </Name>
      ))}
      {[14, 15, 16, 17, 18, 19, 20, 21].map((pin, i) => (
        <Name key={pin} x={540 + 20 * i} y={50}>
          {String(pin)}
        </Name>
      ))}
      <Name x={279} y={381}>
        3.3V
      </Name>
      <Name x={308} y={381}>
        5V
      </Name>
      <Name x={340} y={381}>
        GND
      </Name>
      {Array.from({ length: 16 }, (_, pin) => (
        <text
          key={pin}
          x={(pin < 8 ? 400 : 420) + 20 * pin}
          y="381"
          textAnchor="middle"
          fontSize={pin < 10 ? 13 : 10.5}
          fontWeight="600"
          fill="#fff"
        >
          {`A${pin}`}
        </text>
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i}>
          <Name x={726} y={45 + 20 * i} end="end">
            {String(22 + 2 * i)}
          </Name>
          <Name x={774} y={45 + 20 * i} end="start">
            {String(23 + 2 * i)}
          </Name>
        </g>
      ))}
    </>
  );
});

export const Art: PartArt = ({ state }) => (
  <g>
    <Board />
    <BoardLight x={206.5} y={97} color="#FFC21F" on={num(state['led13'])} />
    <BoardLight x={206.5} y={125} color="#FFC21F" on={state['tx'] ? 1 : 0} />
    <BoardLight x={206.5} y={147} color="#FFC21F" on={state['rx'] ? 1 : 0} />
    <BoardLight x={480.5} y={137} color="#54E38A" on={state['power'] === false ? 0 : 1} />
  </g>
);
