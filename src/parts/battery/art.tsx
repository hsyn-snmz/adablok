import type { PartArt } from '../art-types';
import { Label } from '../common/module';

export const Art: PartArt = () => (
  <g>
    <path d="M0 0V-40Q0 -56 -14 -60" fill="none" stroke="#23272E" strokeWidth="9" strokeLinecap="round" />
    <path d="M40 0V-40Q40 -56 54 -60" fill="none" stroke="#D9362B" strokeWidth="9" strokeLinecap="round" />
    <path d="M0 2V-12M40 2V-12" stroke="#C9D0D6" strokeWidth="6" strokeLinecap="round" />
    <rect x="-50" y="-322" width="140" height="264" rx="10" fill="#000" opacity=".2" transform="translate(4 7)" />
    <rect x="-50" y="-326" width="140" height="272" rx="10" fill="#1B1F27" />
    <path d="M-50 -236H90V-316Q90 -326 80 -326H-40Q-50 -326 -50 -316z" fill="#F0912B" />
    <path d="M-50 -236H90V-228H-50z" fill="#FFD35C" />
    <path
      d="M-44 -66V-316Q-44 -321 -38 -321"
      fill="none"
      stroke="#fff"
      strokeWidth="4"
      strokeLinecap="round"
      opacity=".4"
    />
    <Label x={20} y={-262} size={46}>
      9V
    </Label>
    <Label x={-14} y={-76} size={34} color="#C9D0D6">
      −
    </Label>
    <Label x={54} y={-76} size={34} color="#FF7B70">
      +
    </Label>
    <path d="M26 -206L0 -158H18L12 -116L42 -168H22z" fill="#FFD35C" />
  </g>
);
