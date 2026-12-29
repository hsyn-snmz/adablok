import { num, type PartArt } from '../art-types';
import { Lead } from '../common/lead';

export const Art: PartArt = ({ props, state }) => {
  const warm = Math.min(1, Math.max(0, (num(state['temperature'], num(props['temperature'], 25)) - 25) / 60));
  return (
    <g>
      <Lead d="M0 0V-24Q0 -32 10 -36V-46M40 0V-24Q40 -32 30 -36V-46" />
      <ellipse cx="22" cy="-46" rx="25" ry="23" fill="#000" opacity=".18" />
      <ellipse cx="20" cy="-49" rx="25" ry="23" fill="#0F1216" />
      <ellipse cx="20" cy="-50" rx="24" ry="22" fill="url(#art-bz)" />
      <ellipse cx="20" cy="-50" rx="24" ry="22" fill="#FF4B24" opacity={0.75 * warm} />
      <text
        x="20"
        y="-45"
        fill="#fff"
        fontFamily="'Lexend Variable', sans-serif"
        fontWeight="600"
        fontSize="14"
        textAnchor="middle"
      >
        103
      </text>
      <path
        d="M2 -56A19 17 0 0 1 14 -67"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".5"
      />
    </g>
  );
};
