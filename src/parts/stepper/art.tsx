import { num, type PartArt } from '../art-types';
import { Chip, Label, Pcb, PinNames, PinStrip } from '../common/module';

const PINS = [0, 20, 40, 60, 80, 100];
const WIRES = ['#2F78D8', '#E58AB5', '#F5C518', '#F0912B', '#D9362B'];

export const Art: PartArt = ({ state }) => {
  const coils = Array.isArray(state['coils']) ? (state['coils'] as number[]) : [];
  return (
    <g>
      {/* The motor. */}
      <rect x="-34" y="-262" width="168" height="26" rx="12" fill="#AEB6BF" stroke="#6E7881" strokeWidth="1.4" />
      {[-22, 122].map((x) => (
        <circle key={x} cx={x} cy="-249" r="6" fill="#4B535C" />
      ))}
      <circle cx="53" cy="-243" r="62" fill="#1F2438" opacity=".2" />
      <circle cx="50" cy="-249" r="62" fill="#C9D0D6" stroke="#6E7881" strokeWidth="1.6" />
      <circle cx="50" cy="-249" r="53" fill="none" stroke="#fff" strokeWidth="3" opacity=".7" />
      <rect x="26" y="-196" width="48" height="20" rx="4" fill="#2F78D8" stroke="#1B4C92" />
      {/* An arm on the shaft, so that turning can be seen. */}
      <g transform={`translate(50 -272) rotate(${num(state['angle'])})`}>
        <path
          d="M-9 0L-6 -58Q0 -68 6 -58L9 0z"
          fill="#D9362B"
          stroke="#8E0F14"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle r="15" fill="#D9B45B" stroke="#8D6712" strokeWidth="1.6" />
        <path d="M-9 -4H9M-9 4H9" stroke="#8D6712" strokeWidth="2" />
      </g>
      {WIRES.map((color, index) => (
        <path
          key={color}
          d={`M${34 + index * 8} -178V-150`}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
        />
      ))}
      {/* The driver board. */}
      <PinStrip pins={PINS} />
      <Pcb x={-30} y={-160} width={160} height={136} color="green" />
      <rect x="24" y="-158" width="52" height="20" rx="3" fill="#F3F5F9" stroke="#8D97A5" />
      <Chip x={6} y={-122} width={72} height={24} legs={8} />
      <Label x={42} y={-105} size={11} color="#C9D0D6">
        ULN2003
      </Label>
      {[0, 1, 2, 3].map((index) => (
        <g key={index} transform={`translate(${PINS[index]} -80)`}>
          <circle r="7.5" fill={coils[index] ? '#FF4B38' : '#7E2A24'} stroke="#4A1512" />
          {Boolean(coils[index]) && <circle r="20" fill="url(#art-gl_red)" />}
        </g>
      ))}
      <PinNames names={['IN1', 'IN2', 'IN3', 'IN4', 'GND', '5V']} pins={PINS} y={-28} />
    </g>
  );
};
