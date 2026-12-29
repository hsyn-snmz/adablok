import { num, type PartArt } from '../art-types';

const CABLES = [
  { x: 0, color: '#7A4A24', from: 34 },
  { x: 20, color: '#D9362B', from: 42 },
  { x: 40, color: '#F08A1D', from: 50 },
];

export const Art: PartArt = ({ state }) => (
  <g>
    {CABLES.map(({ x, color, from }) => (
      <path key={x} d={`M${x} -26V-48C${x} -70 ${from} -62 ${from} -92`} fill="none" stroke={color} strokeWidth="8" />
    ))}
    <rect x="-11" y="-30" width="62" height="32" rx="3" fill="url(#art-hdr)" />
    {CABLES.map(({ x }) => (
      <rect key={x} x={x - 4} y="-7" width="8" height="8" rx="1.5" fill="#05070A" stroke="#5B646D" />
    ))}
    <g transform="translate(0 -88)">
      <rect x="-68" y="-94" width="236" height="96" rx="5" fill="#000" opacity=".2" transform="translate(3 6)" />
      <rect x="-68" y="-78" width="236" height="62" rx="5" fill="#174E9E" />
      <circle cx="-55" cy="-47" r="7" fill="#E9EAF4" stroke="#0E3165" />
      <circle cx="155" cy="-47" r="7" fill="#E9EAF4" stroke="#0E3165" />
      <rect x="-40" y="-94" width="180" height="96" rx="6" fill="#1B57AF" />
      <rect x="-40" y="-94" width="180" height="92" rx="6" fill="#2F78D8" />
      <path d="M-37 -8V-87Q-37 -91 -33 -91H134" fill="none" stroke="#A5CBFA" strokeWidth="2.4" />
      <rect x="64" y="-60" width="62" height="28" rx="4" fill="#F1F3F6" />
      <text
        x="95"
        y="-41"
        fill="#1B2036"
        fontFamily="'Lexend Variable', sans-serif"
        fontWeight="600"
        fontSize="14"
        textAnchor="middle"
      >
        SERVO
      </text>
      <circle cx="8" cy="-46" r="38" fill="#1B57AF" />
      <circle cx="8" cy="-46" r="35" fill="#3E88E6" />
      <g transform={`rotate(${90 - num(state['angle'], 90)} 8 -46)`}>
        <path
          d="M-2 -40Q-8 -130 0 -142Q8 -150 16 -142Q24 -130 18 -40z"
          fill="#000"
          opacity=".25"
          transform="translate(3 5)"
        />
        <path
          d="M-10 -46Q-3 -130 0 -144Q8 -153 16 -144Q19 -130 26 -46A18 18 0 0 1 -10 -46z"
          fill="#F7F8FA"
          stroke="#A3ABB6"
          strokeWidth="1.4"
        />
        {[-134, -118, -102, -86].map((y) => (
          <circle key={y} cx="8" cy={y} r="3.6" fill="#8D97A5" />
        ))}
        <circle cx="8" cy="-46" r="11" fill="url(#art-can)" stroke="#7F8991" />
        <path d="M2 -46H14M8 -52V-40" stroke="#4B535C" strokeWidth="3" />
      </g>
    </g>
  </g>
);
