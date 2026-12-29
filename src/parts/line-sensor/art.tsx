import { num, type PartArt } from '../art-types';
import { Chip, Pcb, PinNames, PinStrip, SmallLight } from '../common/module';

const PINS = [0, 20, 40];

export const Art: PartArt = ({ props, state }) => {
  const black = num(props['line']) > 0;
  return (
    <g>
      <rect x="-34" y="-194" width="108" height="42" rx="6" fill="#fff" stroke="#B9C0CC" />
      {(state['line'] === undefined ? black : Boolean(state['line'])) && (
        <rect x="0" y="-194" width="40" height="42" fill="#14171C" />
      )}
      <PinStrip pins={PINS} />
      <Pcb x={-28} y={-158} width={96} height={134} color="blue" />
      <PinNames names={['VCC', 'GND', 'OUT']} pins={PINS} y={-28} />
      <Chip x={-8} y={-96} width={36} height={24} />
      <SmallLight x={52} y={-84} on={Boolean(state['on'])} color="green" />
      <rect x="-14" y="-154" width="68" height="38" rx="5" fill="#0F1216" />
      <circle cx="4" cy="-135" r="13" fill="#B9D6F5" stroke="#56718F" />
      <circle cx="36" cy="-135" r="13" fill="#2B2F45" stroke="#0A0C10" />
      <path d="M-3 -138A9 9 0 0 1 3 -145" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
};
