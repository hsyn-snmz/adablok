import { num, type PartArt } from '../art-types';
import { PinNames, PinStrip, Pcb } from '../common/module';

const PINS = [0, 20, 40, 60, 80];

export const Art: PartArt = ({ state }) => {
  const x = (num(state['x'], 50) - 50) * 0.5;
  // The value of VRy grows when the stick goes down.
  const y = (num(state['y'], 50) - 50) * 0.5;
  const size = state['pressed'] ? 0.93 : 1;
  return (
    <g>
      <PinStrip pins={PINS} />
      <Pcb
        x={-60}
        y={-288}
        width={200}
        height={264}
        color="black"
        holes={[
          [-44, -272],
          [124, -272],
          [-44, -42],
          [124, -42],
        ]}
      />
      <PinNames names={['GND', '5V', 'VRx', 'VRy', 'SW']} pins={PINS} y={-28} />
      <rect x="-34" y="-250" width="148" height="148" rx="10" fill="url(#art-plate)" stroke="#7F8991" />
      <circle cx="40" cy="-176" r="66" fill="#14171C" />
      <circle cx="40" cy="-176" r="60" fill="url(#art-bz2)" />
      <g transform={`translate(${40 + x} ${-176 + y}) scale(${size})`}>
        <circle cx="3" cy="7" r="46" fill="#000" opacity=".35" />
        <circle r="46" fill="#1B1F27" />
        <circle r="44" fill="url(#art-bz)" />
        <circle r="31" fill="none" stroke="#000" strokeWidth="2" opacity=".5" />
        <circle r="29" fill="url(#art-bz2)" />
        <path
          d="M-32 -18A37 37 0 0 1 -8 -36"
          fill="none"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
          opacity=".45"
        />
      </g>
    </g>
  );
};
