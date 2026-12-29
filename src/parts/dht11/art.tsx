import type { PartArt } from '../art-types';
import { Pcb, PinNames, PinStrip, SmallLight } from '../common/module';

const PINS = [0, 20, 40];
const SLOTS = [-128, -114, -100, -86];

export const Art: PartArt = ({ state }) => (
  <g>
    <PinStrip pins={PINS} />
    <Pcb x={-30} y={-192} width={100} height={168} color="black" />
    <PinNames names={['VCC', 'DATA', 'GND']} pins={PINS} y={-28} />
    <SmallLight x={58} y={-36} on={Boolean(state['on'])} color="red" />
    <rect x="-20" y="-178" width="84" height="110" rx="5" fill="#000" opacity=".3" />
    <rect x="-22" y="-184" width="84" height="112" rx="5" fill="#1577C4" />
    <rect x="-22" y="-184" width="84" height="109" rx="5" fill="#33A1EE" />
    <path d="M-19 -80V-178Q-19 -181 -16 -181H56" fill="none" stroke="#C5E6FF" strokeWidth="2" />
    <rect x="-14" y="-174" width="68" height="92" rx="3" fill="#2790DC" />
    <g fill="#0B4A7F">
      {[-158, -144, ...SLOTS].map((y) =>
        [-9, 9, 27].map((x) => <rect key={`${x} ${y}`} x={x} y={y - 8} width="14" height="8" rx="1.5" />),
      )}
    </g>
  </g>
);
