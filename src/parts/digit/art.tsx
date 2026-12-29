import type { PartArt } from '../art-types';

const SHAPES = [
  'M20 -114H60L52 -104H28z',
  'M64 -110V-66L58 -61L52 -68V-100z',
  'M64 -8V-52L58 -57L52 -50V-18z',
  'M20 -4H60L52 -14H28z',
  'M16 -8V-52L22 -57L28 -50V-18z',
  'M16 -110V-66L22 -61L28 -68V-100z',
  'M24 -59L30 -64H50L56 -59L50 -54H30z',
];
/** Seven bars and a dot; a number says how bright each one is. */
export function Segments({ levels }: { levels: readonly number[] }) {
  return (
    <g>
      {SHAPES.map((shape, index) => (
        <path key={index} d={shape} fill="#5A2A2A" />
      ))}
      <circle cx="75" cy="-8" r="5" fill="#5A2A2A" />
      {SHAPES.map((shape, index) => {
        const level = levels[index] ?? 0;
        return (
          level > 0 && (
            <path
              key={index}
              d={shape}
              fill="#FF4433"
              opacity={Math.min(1, level)}
              style={{ filter: 'drop-shadow(0 0 5px #ff4433)' }}
            />
          )
        );
      })}
      {(levels[7] ?? 0) > 0 && <circle cx="75" cy="-8" r="5" fill="#FF4433" />}
    </g>
  );
}

const DARK: number[] = [];

export const Art: PartArt = ({ state }) => (
  <g>
    {[0, 20, 40, 60, 80].flatMap((x) => [
      <rect key={`${x}a`} x={x - 3} y="-6" width="6" height="16" rx="2" fill="url(#art-metalH)" />,
      <rect key={`${x}b`} x={x - 3} y="-130" width="6" height="16" rx="2" fill="url(#art-metalH)" />,
    ])}
    <rect x="-9" y="-127" width="104" height="141" rx="5" fill="#000" opacity=".2" />
    <rect x="-12" y="-133" width="104" height="146" rx="5" fill="#D8DCE2" />
    <rect x="-12" y="-133" width="104" height="142" rx="5" fill="#2A2E36" />
    <path d="M-10 4V-128Q-10 -131 -7 -131H88" fill="none" stroke="#7D8695" strokeWidth="1.6" />
    <Segments levels={(state['segments'] as number[] | undefined) ?? DARK} />
  </g>
);
