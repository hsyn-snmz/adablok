import type { PartArt } from '../art-types';

const LEGS = [
  [0, 0],
  [40, 0],
  [0, 60],
  [40, 60],
] as const;
const SCREWS = [
  [2, 11.5],
  [2, 47.5],
  [38, 11.5],
  [38, 47.5],
] as const;

export function ButtonArt({ pressed = false }: { pressed?: boolean }) {
  return (
    <g>
      <rect x="-7" y="6" width="58" height="58" rx="7" fill="#000" opacity=".18" />
      {LEGS.map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={x - 4.5}
          y={y === 0 ? -5 : 53}
          width="9"
          height="12"
          rx="2"
          fill="url(#art-metalH)"
          stroke="#69727B"
          strokeWidth=".8"
        />
      ))}
      <rect x="-8" y="2" width="56" height="56" rx="6" fill="#22262D" />
      <rect x="-6" y="3.5" width="52" height="52" rx="5" fill="url(#art-plate)" stroke="#7F8991" strokeWidth=".9" />
      <path d="M-3 52V9Q-3 6 0 6H43" fill="none" stroke="#fff" strokeWidth="1.5" opacity=".85" strokeLinecap="round" />
      {SCREWS.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <circle r="3.6" fill="#5B646D" />
          <circle cx="-.6" cy="-.7" r="2.5" fill="#2B3037" />
          <path d="M-1.8 2.6Q1 3.6 2.8 1" stroke="#fff" strokeWidth=".8" fill="none" opacity=".7" />
        </g>
      ))}
      {pressed ? (
        <>
          <circle cx="20" cy="29.5" r="18" fill="#59626B" />
          <circle cx="20" cy="29.5" r="15.5" fill="url(#art-capd)" stroke="#7C5200" />
          <path
            d="M9 28A11 11 0 0 1 19 18.5"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".35"
          />
        </>
      ) : (
        <>
          <circle cx="20" cy="29.5" r="18" fill="#6E7881" />
          <ellipse cx="23.5" cy="34.5" rx="16.5" ry="16" fill="#000" opacity=".3" />
          <circle cx="20" cy="29.5" r="16" fill="#A66C00" />
          <circle cx="19.5" cy="28" r="15.5" fill="url(#art-cap)" />
          <path
            d="M8.5 27A11.5 11.5 0 0 1 18 16.5"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".75"
          />
        </>
      )}
    </g>
  );
}

export const Art: PartArt = ({ state }) => <ButtonArt pressed={Boolean(state['pressed'])} />;
