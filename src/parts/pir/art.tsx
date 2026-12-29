import type { PartArt } from '../art-types';
import { Pcb, PinNames, PinStrip } from '../common/module';

const PINS = [0, 20, 40];

export const Art: PartArt = ({ state }) => {
  const seen = Boolean(state['seen']);
  return (
    <g>
      <PinStrip pins={PINS} />
      <Pcb x={-48} y={-172} width={136} height={148} color="green" />
      <PinNames names={['VCC', 'OUT', 'GND']} pins={PINS} y={-28} />
      <rect x="-32" y="-168" width="104" height="104" rx="8" fill="#D5DAE2" stroke="#98A1AF" />
      <circle cx="20" cy="-116" r="50" fill={seen ? '#FFE3DC' : '#F8FAFD'} stroke="#A9B2C0" strokeWidth="1.6" />
      <g fill="none" stroke="#B9C2CF" strokeWidth="1.6">
        <circle cx="20" cy="-116" r="17" />
        <circle cx="20" cy="-116" r="34" />
        <path d="M20 -133V-166M20 -99V-66M3 -116H-30M37 -116H70M32 -128L55 -151M8 -104L-15 -81M8 -128L-15 -151M32 -104L55 -81" />
      </g>
      {seen && <circle cx="20" cy="-116" r="50" fill="url(#art-gl_red)" />}
      <path d="M-16 -130A40 40 0 0 1 6 -152" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
};
