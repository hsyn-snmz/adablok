import { num, type PartArt } from '../art-types';
import { Lead } from '../common/lead';
import { Label } from '../common/module';

export const Art: PartArt = ({ props, state }) => {
  const warm = Math.min(1, Math.max(0, (num(state['temperature'], num(props['temperature'], 25)) - 25) / 60));
  return (
    <g>
      <Lead d="M0 0V-20Q0 -28 6 -32V-42M20 0V-42M40 0V-20Q40 -28 34 -32V-42" />
      <path d="M-9 -40V-70Q-6 -90 20 -90T49 -70V-40z" fill="#000" opacity=".18" transform="translate(3 4)" />
      <path d="M-10 -40V-70Q-6 -90 20 -90T50 -70V-40z" fill="#0F1216" />
      <path d="M-6 -42V-78H46V-42z" fill="url(#art-chip)" />
      <path d="M-10 -40V-70Q-6 -90 20 -90T50 -70V-40z" fill="#FF4B24" opacity={0.6 * warm} />
      <path d="M-3 -46V-75H40" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".4" />
      <Label x={20} y={-54} size={15}>
        LM35
      </Label>
    </g>
  );
};
