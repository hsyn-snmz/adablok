import type { PartArt } from '../art-types';

function Waves() {
  return (
    <g fill="none" stroke="#BF2F72" strokeWidth="5" strokeLinecap="round">
      {[
        [60, 0.85],
        [74, 0.5],
        [88, 0.25],
      ].map(([radius = 0, opacity]) => {
        const side = radius * Math.SQRT1_2;
        return (
          <path
            key={radius}
            opacity={opacity}
            d={`M${30 - side} ${-side}A${radius} ${radius} 0 0 0 ${30 - side} ${side}M${30 + side} ${-side}A${radius} ${radius} 0 0 1 ${30 + side} ${side}`}
          />
        );
      })}
    </g>
  );
}

export function BuzzerArt({ playing = false, sticker = false }: { playing?: boolean; sticker?: boolean }) {
  return (
    <g>
      {playing && <Waves />}
      <circle cx="34" cy="7" r="47" fill="#000" opacity=".2" />
      <circle cx="30" cy="0" r="47" fill="#12151A" />
      <circle cx="30" cy="-1" r="45.5" fill="url(#art-bz)" />
      <circle cx="30" cy="-1" r="37" fill="#171A20" />
      <circle cx="30" cy="0" r="36" fill="url(#art-bz2)" />
      <g fill="none">
        <circle cx="30" cy="0" r="27" stroke="#000" strokeWidth="1.4" opacity=".45" />
        <circle cx="30" cy=".9" r="27" stroke="#fff" strokeWidth=".8" opacity=".13" />
        <circle cx="30" cy="0" r="18" stroke="#000" strokeWidth="1.4" opacity=".4" />
        <circle cx="30" cy=".9" r="18" stroke="#fff" strokeWidth=".8" opacity=".13" />
      </g>
      {/* The white label tells an active buzzer apart from a passive one. */}
      {sticker && <circle cx="30" cy="0" r="25" fill="#F1F3F6" stroke="#C9CFD8" />}
      <circle cx="30" cy="0" r="9" fill="url(#art-hole)" />
      <path d="M22.5 4A8.5 8.5 0 0 0 37.5 4" fill="none" stroke="#8D97A5" strokeWidth="1.2" opacity=".7" />
      <g fill="none" strokeLinecap="round">
        <path d="M-10 -14A42 42 0 0 1 18 -41.5" stroke="#fff" strokeWidth="3.6" opacity=".5" />
        <path d="M27 -43A42 42 0 0 1 32 -43" stroke="#fff" strokeWidth="3.6" opacity=".4" />
        <path d="M68 18A42 42 0 0 1 50 36" stroke="#9FB2D0" strokeWidth="1.8" opacity=".45" />
        <path d="M54 -5V5M49 0H59" stroke={sticker ? '#22262D' : '#F4F6F8'} strokeWidth="2.8" />
      </g>
    </g>
  );
}

export const Art: PartArt = ({ state }) => <BuzzerArt playing={Boolean(state['playing'])} />;
