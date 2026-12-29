import type { PartArt } from '../art-types';
import { Label } from '../common/module';

export const Art: PartArt = () => (
  <g>
    <path d="M0 0V-44Q0 -56 14 -58" fill="none" stroke="#23272E" strokeWidth="9" strokeLinecap="round" />
    <path d="M40 0V-44Q40 -56 26 -58" fill="none" stroke="#D9362B" strokeWidth="9" strokeLinecap="round" />
    <path d="M0 2V-12M40 2V-12" stroke="#C9D0D6" strokeWidth="6" strokeLinecap="round" />
    {[-6, 34].map((x) => (
      <rect key={x} x={x} y="-232" width="12" height="38" rx="5" fill="url(#art-metalH)" stroke="#69727B" />
    ))}
    <rect x="-46" y="-196" width="140" height="138" rx="18" fill="#000" opacity=".2" />
    <rect x="-50" y="-202" width="140" height="140" rx="18" fill="#2B313B" />
    <path d="M-50 -166V-184Q-50 -202 -32 -202H72Q90 -202 90 -184V-166z" fill="#3E4653" />
    <path
      d="M-42 -80V-180Q-42 -194 -28 -194"
      fill="none"
      stroke="#fff"
      strokeWidth="4"
      strokeLinecap="round"
      opacity=".35"
    />
    <Label x={20} y={-112} size={42}>
      5V
    </Label>
    <Label x={-20} y={-76} size={28} color="#C9D0D6">
      −
    </Label>
    <Label x={60} y={-76} size={28} color="#FF7B70">
      +
    </Label>
    <circle cx="74" cy="-184" r="5" fill="#36D975" />
  </g>
);
