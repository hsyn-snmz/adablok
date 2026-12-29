import type { PartArt } from '../art-types';
import { memo } from 'react';
import { columnX, HOLES, ROWS } from '@shared/circuit/breadboard';

const holePath = (draw: (x: number, y: number) => string) => HOLES.map((hole) => draw(hole.x, hole.y)).join('');
const RIM = holePath((x, y) => `M${x - 5} ${y - 5}h10v10h-10z`);
const RIM_LIGHT = holePath((x, y) => `M${x - 5} ${y + 5}h10v-10`);
const INNER = holePath((x, y) => `M${x - 3.4} ${y - 3.4}h6.8v6.8h-6.8z`);
const INNER_SHADE = holePath((x, y) => `M${x - 3.4} ${y - 1.4}v-2h6.8v2z`);

const RED = '#DA3340';
const BLUE = '#2C62D6';

export const BreadboardArt = memo(function BreadboardArt() {
  return (
    <g>
      <rect x="2" y="9" width="650" height="414" rx="13" fill="#1F2438" opacity=".15" />
      <rect width="650" height="414" rx="13" fill="#CFD2C9" />
      <rect width="650" height="409" rx="13" fill="url(#art-bbd)" stroke="#C3C6BD" />
      <path d="M4 396V13Q4 3 14 3H636" fill="none" stroke="#fff" strokeWidth="2.5" />
      {[67, 349].map((y) => (
        <g key={y} strokeWidth="1.6">
          <path d={`M0 ${y}H650`} stroke="#C6C9C0" />
          <path d={`M0 ${y + 1.6}H650`} stroke="#fff" />
        </g>
      ))}
      <rect y="190" width="650" height="24" fill="url(#art-tr)" />
      <path d="M0 190H650" stroke="#AEB2A8" strokeWidth="1.4" />
      <path d="M0 214H650" stroke="#fff" strokeWidth="1.8" />
      <g strokeWidth="2.2" strokeLinecap="round">
        <path d="M30 13H620M30 355H620" stroke={RED} />
        <path d="M30 59H620M30 401H620" stroke={BLUE} />
      </g>
      <g textAnchor="middle" fontSize="19" fontWeight="700">
        {[15, 635].map((x) =>
          [32, 374].map((y) => (
            <g key={`${x}-${y}`}>
              <text x={x} y={y} fill={RED}>
                {'+'}
              </text>
              <text x={x} y={y + 20} fill={BLUE}>
                {'−'}
              </text>
            </g>
          )),
        )}
      </g>
      <path d={RIM} fill="#D9DBD3" />
      <path d={RIM_LIGHT} fill="none" stroke="#fff" strokeWidth="1.3" />
      <path d={INNER} fill="#3B4048" />
      <path d={INNER_SHADE} fill="#14171B" />
      <g textAnchor="middle" fontSize="13" fontWeight="500" fill="#666C74">
        {[1, 5, 10, 15, 20, 25, 30].map((column) =>
          [81, 338].map((y) => (
            <text key={`${column}-${y}`} x={columnX(column)} y={y}>
              {column}
            </text>
          )),
        )}
        {Object.entries(ROWS).map(([row, y]) =>
          [14, 636].map((x) => (
            <text key={`${row}-${x}`} x={x} y={y + 4}>
              {row}
            </text>
          )),
        )}
      </g>
    </g>
  );
});

export const Art: PartArt = () => <BreadboardArt />;
