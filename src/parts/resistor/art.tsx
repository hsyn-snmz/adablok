import { num, type PartArt } from '../art-types';
import { Lead } from '../common/lead';

const BODY =
  'M27 -12C18.5 -12 16.5 -6.5 16.5 0S18.5 12 27 12C33 12 34 9.2 40 9.2H60C66 9.2 67 12 73 12C81.5 12 83.5 6.5 83.5 0S81.5 -12 73 -12C67 -12 66 -9.2 60 -9.2H40C34 -9.2 33 -12 27 -12z';
const BAND_COLORS = [
  '#1E1E20',
  '#7A431C',
  '#D42A23',
  '#EB7A16',
  '#F2C81C',
  '#2E9A47',
  '#2B62C9',
  '#7C3FA8',
  '#8B9096',
  '#F4F4F2',
];
const GOLD = '#CFA02C';

/** The three colour bands that stand for the value: two digits and the number of zeros. */
export function resistorBands(ohms: number): [string, string, string] {
  const zeros = Math.floor(Math.log10(ohms)) - 1;
  const digits = Math.round(ohms / 10 ** zeros);
  const color = (digit: number) => BAND_COLORS[digit] ?? '#1E1E20';
  return [color(Math.floor(digits / 10)), color(digits % 10), color(zeros)];
}

function Band({ x, half, color }: { x: number; half: number; color: string }) {
  const d = `M${x} ${-half}Q${x - 1.6} 0 ${x} ${half}H${x + 6}Q${x + 4.4} 0 ${x + 6} ${-half}z`;
  return (
    <>
      <path d={d} fill={color} />
      <path d={d} fill="url(#art-shade)" />
    </>
  );
}

export function ResistorArt({ ohms = 330 }: { ohms?: number }) {
  const [first, second, third] = resistorBands(ohms);
  return (
    <g>
      <path d={BODY} transform="translate(3 6)" fill="#000" opacity=".16" />
      <Lead d="M0 0H20" />
      <Lead d="M80 0H100" />
      <path d={BODY} fill="url(#art-body)" />
      <Band x={24.5} half={11.8} color={first} />
      <Band x={40.5} half={9.2} color={second} />
      <Band x={50.5} half={9.2} color={third} />
      <Band x={70} half={11.7} color={GOLD} />
      <path
        d="M23 -6.5Q26 -8.5 32 -7.2Q36 -5.6 42 -5.6H60Q66 -5.6 70 -7.2Q75 -8.3 77 -6.5"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity=".55"
      />
      <path d={BODY} fill="none" stroke="#8A5C2C" strokeWidth="1.1" />
    </g>
  );
}

export const Art: PartArt = ({ props }) => <ResistorArt ohms={num(props['ohms'], 330)} />;
