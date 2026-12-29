import { num, type PartArt } from '../art-types';
import { Lead } from '../common/lead';

export const Art: PartArt = ({ props, state }) => {
  const light = num(state['light'], num(props['light'], 60));
  return (
    <g>
      <Lead d="M0 0V-26Q0 -32 8 -36V-46M40 0V-26Q40 -32 32 -36V-46" />
      <circle cx="23" cy="-46" r="29" fill="#000" opacity=".18" />
      <circle cx="20" cy="-50" r="29" fill="#B5651D" />
      <circle cx="20" cy="-51" r="28" fill="#F3C98A" />
      <path
        d="M4 -68H36M4 -68Q-2 -64 4 -61H36Q42 -57 36 -54H4Q-2 -50 4 -47H36Q42 -43 36 -40H4Q-2 -36 4 -34H34"
        fill="none"
        stroke="#C2410C"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <circle cx="4" cy="-68" r="4" fill="#D9DEE3" />
      <circle cx="35" cy="-34" r="4" fill="#D9DEE3" />
      <circle cx="20" cy="-51" r="28" fill="#0C1330" opacity={0.45 * (1 - light / 100)} />
      <path
        d="M-2 -57A23 23 0 0 1 12 -73"
        fill="none"
        stroke="#fff"
        strokeWidth="3.4"
        strokeLinecap="round"
        opacity=".75"
      />
    </g>
  );
};
