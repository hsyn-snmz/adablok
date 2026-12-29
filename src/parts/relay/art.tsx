import type { PartArt } from '../art-types';
import { Label, Pcb, PinNames, PinStrip, SmallLight, Terminal } from '../common/module';

const PINS = [0, 20, 40];

export const Art: PartArt = ({ state }) => {
  const on = Boolean(state['on']);
  return (
    <g>
      <PinStrip pins={PINS} />
      <Pcb x={-44} y={-302} width={128} height={278} color="blue" />
      <PinNames names={['GND', 'VCC', 'IN']} pins={PINS} y={-28} />
      <SmallLight x={62} y={-46} on={Boolean(state['powered'])} color="red" />
      <SmallLight x={62} y={-28} on={on} color="green" />
      <Terminal pins={[-20, 20, 60]} y={-294} up color="green" />
      <Label x={-20} y={-232} size={12}>
        NC
      </Label>
      <Label x={20} y={-232} size={12}>
        COM
      </Label>
      <Label x={60} y={-232} size={12}>
        NO
      </Label>
      <rect x="-34" y="-222" width="108" height="142" rx="5" fill="#000" opacity=".25" transform="translate(3 6)" />
      <rect x="-34" y="-222" width="108" height="142" rx="5" fill="#1B57AF" />
      <rect x="-34" y="-222" width="108" height="138" rx="5" fill="#2F78D8" />
      <path d="M-31 -90V-215Q-31 -219 -27 -219H68" fill="none" stroke="#A5CBFA" strokeWidth="2.2" />
      <g fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round">
        <path d={on ? 'M20 -112V-136L50 -170' : 'M20 -112V-136L-10 -170'} />
        <path d="M-12 -176V-194M52 -176V-194" />
      </g>
      <circle cx="20" cy="-110" r="5" fill="#fff" />
    </g>
  );
};
