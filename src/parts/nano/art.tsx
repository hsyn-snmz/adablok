import { memo } from 'react';
import { num, type PartArt } from '../art-types';

const BOTTOM = ['D13', '3V3', 'REF', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', '5V', 'RST', 'GND', 'VIN'];
const TOP = ['D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'GND', 'RST', 'RX0', 'TX1'];
const OUTLINE = 'M-31 -131H311Q317 -131 317 -125V5Q317 11 311 11H-31Q-37 11 -37 5V-125Q-37 -131 -31 -131z';
/** The lights on the board from left to right, with their middle. */
const LIGHTS = { tx: 196, rx: 214, power: 232, led13: 250 };

const Board = memo(function Board() {
  return (
    <>
      <path d={OUTLINE} transform="translate(3 7)" fill="#1F2438" opacity=".22" />
      <path d={OUTLINE} transform="translate(0 3)" fill="#07474E" />
      <path d={OUTLINE} fill="url(#art-pcb)" />
      <path d="M-35 4V-124Q-35 -129 -30 -129H309" fill="none" stroke="#7FD6DC" strokeWidth="1.6" opacity=".7" />
      {[
        [-28, -120],
        [-28, 0],
        [308, -120],
        [308, 0],
      ].map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r="4.5" fill="#E9EAF4" stroke="#07474E" strokeWidth="1.4" />
      ))}
      {[-120, 0].flatMap((y) =>
        BOTTOM.map((_, index) => (
          <g key={`${index},${y}`} transform={`translate(${20 * index} ${y})`}>
            <circle r="7.6" fill="#D9B45B" stroke="#8E6E22" strokeWidth=".8" />
            <rect
              x="-3.4"
              y="-3.4"
              width="6.8"
              height="6.8"
              rx="1.2"
              fill="#E6EAED"
              stroke="#69727B"
              strokeWidth=".8"
            />
          </g>
        )),
      )}
      <g fill="#fff" fontSize="8.7" fontWeight="600" textAnchor="middle">
        {TOP.map((name, index) => (
          <text key={index} x={20 * index} y="-101">
            {name}
          </text>
        ))}
        {BOTTOM.map((name, index) => (
          <text key={index} x={20 * index} y="-12">
            {name}
          </text>
        ))}
      </g>
      <rect x="-44" y="-84" width="52" height="54" rx="4" fill="#1F2438" opacity=".25" />
      <rect x="-47" y="-88" width="52" height="54" rx="4" fill="url(#art-usb)" stroke="#7A838C" strokeWidth="1.2" />
      <rect x="-47" y="-88" width="9" height="54" rx="4" fill="#fff" opacity=".45" />
      <path d="M-30 -74H-6M-30 -48H-6" stroke="#8B949D" strokeWidth="1.4" />
      <g transform="translate(82 -60) rotate(45)">
        {[-15, -9, -3, 3, 9, 15].map((at) => (
          <g key={at} fill="#D9DEE3">
            <rect x={at - 1.6} y="-26" width="3.2" height="52" />
            <rect x="-26" y={at - 1.6} width="52" height="3.2" />
          </g>
        ))}
        <rect x="-21" y="-21" width="42" height="42" rx="2.5" fill="url(#art-chip)" />
        <circle cx="-14" cy="-14" r="2.4" fill="#6A7380" />
      </g>
      <text x="122" y="-55" fontSize="17" fontWeight="700" fill="#fff">
        NANO
      </text>
      <rect x="20" y="-68" width="14" height="22" rx="7" fill="#C3CAD1" stroke="#7F8991" strokeWidth=".8" />
      <rect x="196" y="-50" width="36" height="24" rx="2" fill="url(#art-plate)" stroke="#7F8991" strokeWidth="1" />
      <rect x="205" y="-45" width="18" height="14" rx="6" fill="#59626B" />
      <g fill="#fff" fontSize="8.4" fontWeight="600" textAnchor="middle">
        <text x={LIGHTS.tx} y="-83">
          TX
        </text>
        <text x={LIGHTS.rx} y="-83">
          RX
        </text>
        <text x={LIGHTS.power} y="-83">
          ON
        </text>
        <text x={LIGHTS.led13} y="-83">
          L
        </text>
      </g>
      <rect x="268" y="-85" width="42" height="60" rx="2" fill="#1B1E24" stroke="#3B414B" strokeWidth="1" />
      {[-74, -55, -36].flatMap((y) =>
        [279, 299].map((x) => (
          <g key={`${x},${y}`}>
            <circle cx={x} cy={y} r="4.2" fill="#D8B55B" />
            <circle cx={x - 1} cy={y - 1} r="1.6" fill="#FFF1C4" />
          </g>
        )),
      )}
    </>
  );
});

function Light({ x, color, on }: { x: number; color: string; on: number }) {
  return (
    <>
      <rect x={x - 4.5} y="-79" width="9" height="13" rx="1" fill="#F5E3A6" stroke="#8D8772" strokeWidth=".6" />
      {on > 0 && (
        <g opacity={on}>
          <circle cx={x} cy="-72.5" r="18" fill={color} opacity=".28" />
          <rect x={x - 4.5} y="-79" width="9" height="13" rx="1" fill={color} />
        </g>
      )}
    </>
  );
}

export const Art: PartArt = ({ state }) => (
  <g>
    <Board />
    <Light x={LIGHTS.tx} color="#FFC21F" on={state['tx'] ? 1 : 0} />
    <Light x={LIGHTS.rx} color="#FFC21F" on={state['rx'] ? 1 : 0} />
    <Light x={LIGHTS.power} color="#54E38A" on={state['power'] === false ? 0 : 1} />
    <Light x={LIGHTS.led13} color="#FFC21F" on={num(state['led13'])} />
  </g>
);
