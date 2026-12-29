import type { PartArt } from '../art-types';
import { Label, Pcb, PinNames, PinStrip, SmallLight, Terminal } from '../common/module';

const INPUTS = [120, 140, 160, 180, 200, 220];

export const Art: PartArt = ({ state }) => (
  <g>
    <Pcb
      x={-46}
      y={-326}
      width={332}
      height={302}
      color="red"
      holes={[
        [-30, -72],
        [270, -72],
      ]}
    />
    <PinStrip pins={INPUTS} />
    <PinNames names={['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB']} pins={INPUTS} y={-34} />
    <Terminal pins={[0, 32, 64]} y={0} />
    <g>
      <Label x={0} y={-54}>
        12V
      </Label>
      <Label x={32} y={-54}>
        GND
      </Label>
      <Label x={66} y={-54}>
        5V
      </Label>
    </g>
    <Terminal pins={[-20, 12]} y={-318} up />
    <Terminal pins={[228, 260]} y={-318} up />
    <Label x={-4} y={-254} size={11}>
      OUT1 OUT2
    </Label>
    <Label x={236} y={-254} size={11}>
      OUT3 OUT4
    </Label>
    <SmallLight x={90} y={-80} on={Boolean(state['on'])} color="red" />
    <rect x="46" y="-312" width="150" height="142" rx="5" fill="#000" opacity=".25" transform="translate(4 7)" />
    <rect x="46" y="-312" width="150" height="142" rx="5" fill="#14171C" />
    {Array.from({ length: 8 }, (_, index) => (
      <rect
        key={index}
        x={50 + index * 18.2}
        y="-309"
        width="11"
        height="136"
        rx="2"
        fill="url(#art-jack)"
        stroke="#000"
        strokeWidth=".8"
      />
    ))}
    <rect x="62" y="-166" width="118" height="26" rx="3" fill="url(#art-chip)" />
    <Label x={121} y={-148} size={14} color="#D5DBE4">
      L298N
    </Label>
    {[
      [-6, -170],
      [-6, -124],
      [244, -170],
      [244, -124],
    ].map(([x, y]) => (
      <g key={`${x} ${y}`}>
        <circle cx={x} cy={y} r="19" fill="url(#art-can)" stroke="#6E7881" />
        <path d={`M${x! - 17} ${y! - 8}A19 19 0 0 1 ${x! + 17} ${y! - 8}z`} fill="#23272E" />
      </g>
    ))}
  </g>
);
