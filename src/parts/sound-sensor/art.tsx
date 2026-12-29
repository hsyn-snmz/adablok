import type { PartArt } from '../art-types';
import { Chip, Pcb, PinNames, PinStrip, SmallLight, Trimmer } from '../common/module';

const PINS = [0, 20, 40, 60];

export const Art: PartArt = ({ state }) => (
  <g>
    <PinStrip pins={PINS} />
    <Pcb
      x={-30}
      y={-200}
      width={120}
      height={176}
      color="red"
      holes={[
        [-14, -40],
        [74, -40],
      ]}
    />
    <PinNames names={['AO', 'GND', 'VCC', 'DO']} pins={PINS} y={-44} />
    <Trimmer x={-20} y={-140} />
    <Chip x={34} y={-134} width={44} height={28} />
    <SmallLight x={-4} y={-88} on={Boolean(state['on'])} color="red" />
    <SmallLight x={66} y={-88} on={Boolean(state['loud'])} color="green" />
    <circle cx="33" cy="-204" r="46" fill="#000" opacity=".22" />
    <circle cx="30" cy="-210" r="46" fill="url(#art-can)" stroke="#6E7881" strokeWidth="1.5" />
    <circle cx="30" cy="-210" r="38" fill="#14171C" />
    <circle cx="30" cy="-210" r="36" fill="url(#art-bz2)" />
    <path
      d="M-8 -222A40 40 0 0 1 14 -247"
      fill="none"
      stroke="#fff"
      strokeWidth="4"
      strokeLinecap="round"
      opacity=".9"
    />
    {Boolean(state['loud']) && (
      <g fill="none" stroke="#A62B78" strokeWidth="6" strokeLinecap="round">
        <path d="M-22 -240A60 60 0 0 0 -22 -180M82 -240A60 60 0 0 1 82 -180" />
      </g>
    )}
  </g>
);
