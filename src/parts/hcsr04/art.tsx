import type { PartArt } from '../art-types';
import { Chip, Label, Pcb, PinNames, PinStrip } from '../common/module';

const PINS = [0, 20, 40, 60];

function Eye({ x, letter }: { x: number; letter: string }) {
  return (
    <g>
      <circle cx={x + 3} cy="-96" r="62" fill="#000" opacity=".25" />
      <circle cx={x} cy="-102" r="62" fill="url(#art-can)" stroke="#6E7881" strokeWidth="1.5" />
      <circle cx={x} cy="-102" r="50" fill="#8D969F" />
      <circle cx={x} cy="-102" r="47" fill="#2A3039" />
      <g stroke="#7A848F" strokeWidth="1.6" opacity=".7">
        {[-32, -16, 0, 16, 32].map((d) => (
          <path
            key={d}
            d={`M${x + d} ${-102 - Math.sqrt(2116 - d * d)}V${-102 + Math.sqrt(2116 - d * d)}M${x - Math.sqrt(2116 - d * d)} ${-102 + d}H${x + Math.sqrt(2116 - d * d)}`}
          />
        ))}
      </g>
      <circle cx={x} cy="-102" r="17" fill="#A9B2BA" stroke="#5B646D" />
      <path
        d={`M${x - 52} -118A56 56 0 0 1 ${x - 20} -153`}
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".9"
      />
      <Label x={x < 30 ? x - 58 : x + 58} y={-34} size={15}>
        {letter}
      </Label>
    </g>
  );
}

export const Art: PartArt = ({ state }) => (
  <g>
    <PinStrip pins={PINS} />
    <Pcb
      x={-146}
      y={-178}
      width={352}
      height={154}
      color="blue"
      holes={[
        [-132, -164],
        [192, -164],
      ]}
    />
    <PinNames names={['VCC', 'Trig', 'Echo', 'GND']} pins={PINS} y={-28} />
    <Chip x={6} y={-160} width={48} height={22} legs={4} />
    <Eye x={-66} letter="T" />
    <Eye x={126} letter="R" />
    {Boolean(state['active']) && (
      <g fill="none" stroke="#4DA6FF" strokeWidth="6" strokeLinecap="round">
        <path d="M-106 -188Q-66 -208 -26 -188" opacity=".9" />
        <path d="M-120 -204Q-66 -232 -12 -204" opacity=".55" />
      </g>
    )}
  </g>
);
