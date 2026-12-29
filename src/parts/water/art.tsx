import { num, type PartArt } from '../art-types';
import { Pcb, PinNames, PinStrip, SmallLight } from '../common/module';

const PINS = [0, 20, 40];
const LINES = Array.from({ length: 10 }, (_, index) => -36 + index * 12.5);

export const Art: PartArt = ({ props, state }) => {
  const level = num(state['level'], num(props['level'], 0)) / 100;
  const height = 270 * level;
  return (
    <g>
      <PinStrip pins={PINS} up />
      <Pcb
        x={-52}
        y={24}
        width={144}
        height={376}
        color="red"
        holes={[
          [-36, 42],
          [76, 42],
        ]}
      />
      <PinNames names={['S', '+', '−']} pins={PINS} y={54} />
      <SmallLight x={20} y={76} on={Boolean(state['on'])} color="red" />
      <g stroke="#F2D98B" strokeWidth="6" strokeLinecap="round">
        {LINES.map((x, index) => (
          <path key={x} d={`M${x} ${index % 2 ? 118 : 104}V${index % 2 ? 386 : 372}`} />
        ))}
      </g>
      {level > 0 && (
        <g>
          <rect x="-60" y={400 - height} width="160" height={height + 12} rx="6" fill="#3AA0F0" opacity=".45" />
          <path d={`M-58 ${401 - height}H98`} stroke="#E4F4FF" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};
