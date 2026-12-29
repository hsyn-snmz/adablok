import { num, type PartArt } from '../art-types';
import { Chip, Pcb, PinNames, PinStrip, SmallLight, Trimmer } from '../common/module';

const PINS = [0, 20, 40];
/** Places of the drops, in the order they fall. */
const DROPS = [
  ...[
    [-24, 206, 9],
    [52, 262, 11],
    [12, 230, 8],
    [70, 192, 9],
    [-30, 290, 10],
  ],
  ...[
    [30, 300, 9],
    [30, 182, 8],
    [-2, 268, 10],
    [76, 302, 8],
    [-34, 246, 8],
  ],
] as [number, number, number][];

export const Art: PartArt = ({ props, state }) => {
  const wet = num(state['wet'], num(props['wet'])) / 100;
  return (
    <g>
      <path d="M8 124V158M32 124V158" fill="none" stroke="#343A46" strokeWidth="6" />
      <path d="M8 124V158" fill="none" stroke="#D9362B" strokeWidth="6" />
      <PinStrip pins={PINS} up />
      <Pcb x={-28} y={24} width={96} height={104} color="blue" />
      <PinNames names={['VCC', 'GND', 'AO']} pins={PINS} y={62} />
      <Chip x={-18} y={92} width={34} height={22} />
      <Trimmer x={28} y={86} size={32} />
      <SmallLight x={56} y={48} on={Boolean(state['on'])} color="green" />
      <rect x="-51" y="161" width="148" height="172" rx="8" fill="#1F2438" opacity=".2" />
      <rect x="-54" y="156" width="148" height="172" rx="8" fill="#2B313B" />
      <g fill="none" stroke="#C9D0D6" strokeWidth="6" strokeLinecap="round">
        <path d="M-42 168V316M82 168V316" />
        <path d="M-42 174H66M-42 206H66M-42 238H66M-42 270H66M-42 302H66" />
        <path d="M82 190H-26M82 222H-26M82 254H-26M82 286H-26M82 316H-26" />
      </g>
      {DROPS.slice(0, Math.ceil(wet * DROPS.length)).map(([x, y, size]) => (
        <g key={`${x}-${y}`}>
          <ellipse
            cx={x}
            cy={y}
            rx={size * (1 + 0.5 * wet)}
            ry={size}
            fill="#5AA9F5"
            stroke="#2468B4"
            strokeWidth="1.4"
            opacity=".88"
          />
          <ellipse cx={x - size * 0.35} cy={y - size * 0.35} rx={size * 0.3} ry={size * 0.22} fill="#fff" />
        </g>
      ))}
    </g>
  );
};
