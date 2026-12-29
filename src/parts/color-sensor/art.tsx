import { num, type PartArt } from '../art-types';
import { Chip, Pcb, PinNames, PinStrip } from '../common/module';
import { CARDS } from './cards';

const PINS = [0, 20, 40, 60];

export const Art: PartArt = ({ props, state }) => {
  const card = num(state['card'], num(props['card']));
  const on = Boolean(state['on']);
  return (
    <g>
      {card > 0 && (
        <g>
          <rect x="-29" y="-234" width="122" height="66" rx="7" fill="#1F2438" opacity=".2" />
          <rect x="-32" y="-240" width="124" height="66" rx="7" fill={CARDS[card]?.swatch} stroke="#5C6780" />
        </g>
      )}
      <PinStrip pins={PINS} />
      <Pcb
        x={-30}
        y={-186}
        width={120}
        height={162}
        color="black"
        holes={[
          [-14, -170],
          [74, -170],
        ]}
      />
      <PinNames names={['VIN', 'GND', 'SCL', 'SDA']} pins={PINS} y={-28} />
      <Chip x={12} y={-148} width={36} height={30} />
      <rect x="20" y="-142" width="20" height="18" rx="2" fill="#CFE0F5" stroke="#6D7F98" />
      <g fill="#E8332A">
        <rect x="22" y="-140" width="7" height="6" />
        <rect x="31" y="-140" width="7" height="6" fill="#22A654" />
        <rect x="22" y="-132" width="7" height="6" fill="#2B66E0" />
        <rect x="31" y="-132" width="7" height="6" fill="#fff" />
      </g>
      {[-10, 70].map((x) => (
        <g key={x}>
          <rect x={x - 9} y="-142" width="18" height="18" rx="3" fill="#F6E9A8" stroke="#9A8A3E" />
          {on && <circle cx={x} cy="-133" r="24" fill="url(#art-on_yellow)" />}
        </g>
      ))}
    </g>
  );
};
