import { num, type PartArt } from '../art-types';
import { Lead } from '../common/lead';

const MIX = 'rgb-glow';

export const Art: PartArt = ({ state }) => {
  const [red, green, blue] = ['red', 'green', 'blue'].map((color) => Math.min(1, num(state[color]))) as [
    number,
    number,
    number,
  ];
  const level = Math.max(red, green, blue);
  // Only the proportion makes the colour; the strength makes the glow.
  const share = (value: number) => Math.round(60 + (195 * value) / (level || 1));
  const color = `rgb(${share(red)} ${share(green)} ${share(blue)})`;
  const glow = `${MIX}-${share(red)}-${share(green)}-${share(blue)}`;
  return (
    <g>
      {level > 0 && (
        <>
          <radialGradient id={glow}>
            <stop offset="0" stopColor={color} stopOpacity=".9" />
            <stop offset=".35" stopColor={color} stopOpacity=".4" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
          <circle cx="30" cy="-90" r="112" fill={`url(#${glow})`} opacity={level} />
        </>
      )}
      <Lead d="M0 0V-20Q0 -30 9 -36Q14 -40 14 -52" />
      <Lead d="M20 0V-30Q24 -40 24 -52" />
      <Lead d="M40 0V-30Q36 -40 36 -52" />
      <Lead d="M60 0V-20Q60 -30 51 -36Q46 -40 46 -52" />
      <path
        d="M2 -64Q2 -68 6 -68H54Q58 -68 58 -64V-54Q58 -50 54 -50H6Q2 -50 2 -54z"
        fill="#E4E9F2"
        stroke="#8D97A5"
        strokeWidth="1.2"
      />
      <path
        d="M7 -66V-100A23 23 0 0 1 53 -100V-66Q30 -61 7 -66z"
        fill="#F3F6FC"
        fillOpacity=".92"
        stroke="#8D97A5"
        strokeWidth="1.2"
      />
      {level > 0 && (
        <path d="M7 -66V-100A23 23 0 0 1 53 -100V-66Q30 -61 7 -66z" fill={color} opacity={0.35 + 0.55 * level} />
      )}
      <circle cx="22" cy="-82" r="5.5" fill="#E8332A" opacity={0.45 + 0.55 * red} />
      <circle cx="30" cy="-92" r="5.5" fill="#22A654" opacity={0.45 + 0.55 * green} />
      <circle cx="38" cy="-82" r="5.5" fill="#2B66E0" opacity={0.45 + 0.55 * blue} />
      <path
        d="M13 -72V-100A17 17 0 0 1 24 -116"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        opacity=".8"
      />
    </g>
  );
};
