import type { PartArt } from '../art-types';
import { Chip, Label, Pcb, PinNames, PinStrip, SmallLight } from '../common/module';

const PINS = [0, 20, 40, 60];
const PADS = Array.from({ length: 9 }, (_, index) => -222 + index * 15);

export const Art: PartArt = ({ state }) => (
  <g>
    <PinStrip pins={PINS} />
    <Pcb x={-30} y={-286} width={120} height={262} />
    <PinNames names={['VCC', 'GND', 'TXD', 'RXD']} pins={PINS} y={-30} />
    <rect x="-20" y="-276" width="100" height="184" rx="3" fill="#0E5231" />
    <rect x="-20" y="-278" width="100" height="184" rx="3" fill="#1D8A55" />
    {PADS.map((y) => (
      <g key={y} fill="#D9B45B">
        <rect x="-20" y={y} width="9" height="8" rx="1" />
        <rect x="71" y={y} width="9" height="8" rx="1" />
      </g>
    ))}
    <path
      d="M-8 -234V-268H6V-244H20V-268H34V-244H48V-268H66"
      fill="none"
      stroke="#D9B45B"
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <Chip x={8} y={-218} width={44} height={44} legs={5} />
    <Chip x={4} y={-154} width={52} height={34} legs={6} />
    <Label x={30} y={-76} size={14}>
      HC-05/06
    </Label>
    <SmallLight x={76} y={-62} on={Boolean(state['on'])} color="red" />
  </g>
);
