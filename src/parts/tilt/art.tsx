import { num, type PartArt } from '../art-types';
import { Chip, Pcb, PinNames, PinStrip, SmallLight, Trimmer } from '../common/module';

const PINS = [0, 20, 40];

export const Art: PartArt = ({ props, state }) => {
  const tilted = state['tilted'] === undefined ? num(props['tilted']) > 0 : Boolean(state['tilted']);
  return (
    <g>
      <PinStrip pins={PINS} />
      <Pcb x={-28} y={-154} width={96} height={130} color="blue" />
      <PinNames names={['VCC', 'GND', 'DO']} pins={PINS} y={-28} />
      <Chip x={-18} y={-92} width={36} height={22} />
      <Trimmer x={28} y={-98} size={32} />
      <SmallLight x={54} y={-50} on={Boolean(state['on'])} color="red" />
      <g transform={`rotate(${tilted ? 48 : 0} 20 -142)`}>
        <path d="M12 -142V-160M28 -142V-160" stroke="#9BA4AD" strokeWidth="4" />
        <rect x="4" y="-220" width="32" height="62" rx="6" fill="#E3B94F" stroke="#8D6712" strokeWidth="1.6" />
        <rect x="10" y="-214" width="20" height="50" rx="4" fill="#FFF6DA" stroke="#B9902F" />
        <circle cx="20" cy={tilted ? -206 : -172} r="8" fill="url(#art-can)" stroke="#6E7881" />
        <path d="M8 -166V-212" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
      </g>
    </g>
  );
};
