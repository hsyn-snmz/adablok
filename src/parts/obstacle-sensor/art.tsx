import { num, type PartArt } from '../art-types';
import { Chip, Pcb, PinNames, PinStrip, SmallLight, Trimmer } from '../common/module';

const PINS = [0, 20, 40];

function Bulb({ x, color, edge }: { x: number; color: string; edge: string }) {
  return (
    <g>
      <path d={`M${x - 5} -168V-184M${x + 5} -168V-184`} stroke="#9BA4AD" strokeWidth="4" />
      <path d={`M${x - 15} -182V-206A15 15 0 0 1 ${x + 15} -206V-182z`} fill={color} stroke={edge} strokeWidth="1.4" />
      <path
        d={`M${x - 9} -188V-205A9 9 0 0 1 ${x - 3} -213`}
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".7"
      />
    </g>
  );
}

export const Art: PartArt = ({ props, state }) => {
  const seen = state['obstacle'] === undefined ? num(props['obstacle']) > 0 : Boolean(state['obstacle']);
  return (
    <g>
      {seen && (
        <g>
          <rect x="-24" y="-254" width="88" height="20" rx="5" fill="#C9702A" />
          <path d="M-24 -244H64M-2 -254V-244M42 -254V-244M20 -244V-234" stroke="#F2C08F" strokeWidth="2" />
        </g>
      )}
      <Bulb x={0} color="#EAF2FC" edge="#7E93AB" />
      <Bulb x={40} color="#23283A" edge="#0A0C10" />
      <PinStrip pins={PINS} />
      <Pcb x={-28} y={-174} width={96} height={150} color="blue" />
      <PinNames names={['VCC', 'GND', 'OUT']} pins={PINS} y={-28} />
      <Trimmer x={0} y={-162} />
      <Chip x={-14} y={-100} width={40} height={24} />
      <SmallLight x={52} y={-104} on={Boolean(state['on'])} color="red" />
      <SmallLight x={52} y={-84} on={seen && Boolean(state['on'])} color="green" />
    </g>
  );
};
