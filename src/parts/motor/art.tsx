import { num, type PartArt } from '../art-types';
import { Lead } from '../common/lead';

const BLADE = 'M0 -8C-34 -22 -46 -62 -22 -84C0 -88 14 -50 0 -8z';

export const Art: PartArt = ({ state }) => {
  const speed = Math.abs(num(state['speed']));
  return (
    <g>
      <Lead d="M0 0V-40M40 0V-40" />
      <circle cx="23" cy="-104" r="64" fill="#000" opacity=".2" />
      <circle cx="20" cy="-110" r="64" fill="url(#art-can)" stroke="#6E7881" strokeWidth="1.6" />
      <circle cx="20" cy="-110" r="50" fill="none" stroke="#7F8991" strokeWidth="2" opacity=".7" />
      <path
        d="M-34 -132A58 58 0 0 1 0 -164"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        opacity=".9"
      />
      <rect x="-14" y="-50" width="68" height="16" rx="4" fill="#F1F3F6" stroke="#9BA4AD" />
      <text x="-4" y="-38" fill="#1B2036" fontFamily="'Lexend Variable', sans-serif" fontWeight="600" fontSize="12">
        M
      </text>
      <g transform="translate(20 -160)">
        {speed > 25 && <circle r="86" fill="#F7B90F" opacity=".22" />}
        <g transform={`rotate(${num(state['angle'])})`}>
          {[0, 120, 240].map((turn) => (
            <path
              key={turn}
              d={BLADE}
              transform={`rotate(${turn})`}
              fill="#F7B90F"
              stroke="#A66C00"
              strokeWidth="1.6"
              opacity={speed > 60 ? 0.75 : 1}
            />
          ))}
          <circle r="13" fill="#D9362B" stroke="#8E0F14" />
          <circle cx="-3" cy="-4" r="4" fill="#fff" opacity=".6" />
        </g>
      </g>
    </g>
  );
};
