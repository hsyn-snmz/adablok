import { num, type PartArt } from '../art-types';
import { PinNames, PinStrip, Pcb } from '../common/module';
import { Segments } from '../digit/art';

const PINS = [0, 20, 40, 60];
const PLACES = [-96, -34, 40, 102];

export const Art: PartArt = ({ state }) => {
  const level = num(state['level']);
  const segments = (state['segments'] as number[] | undefined) ?? [];
  const bars = (byte: number) =>
    Array.from({ length: 7 }, (_, bit) => ((byte >> bit) & 1) * (0.35 + 0.65 * level) * Number(level > 0));
  const colon = level > 0 && (segments[1] ?? 0) & 0x80;
  return (
    <g>
      <PinStrip pins={PINS} />
      <Pcb
        x={-120}
        y={-200}
        width={300}
        height={176}
        color="blue"
        holes={[
          [-106, -186],
          [166, -186],
          [-106, -38],
          [166, -38],
        ]}
      />
      <PinNames names={['CLK', 'DIO', 'VCC', 'GND']} pins={PINS} y={-28} />
      <rect x="-108" y="-172" width="276" height="112" rx="4" fill="#000" opacity=".25" transform="translate(2 4)" />
      <rect x="-108" y="-172" width="276" height="112" rx="4" fill="#23272E" />
      <path d="M-106 -64V-170H165" fill="none" stroke="#7D8695" strokeWidth="1.6" />
      {PLACES.map((x, index) => (
        <g key={x} transform={`translate(${x} -66) scale(.82)`}>
          <Segments levels={bars(segments[index] ?? 0)} />
        </g>
      ))}
      {[-128, -98].map((y) => (
        <circle key={y} cx="32" cy={y} r="4.5" fill={colon ? '#FF4433' : '#5A2A2A'} />
      ))}
    </g>
  );
};
