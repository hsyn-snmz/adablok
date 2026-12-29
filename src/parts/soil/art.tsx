import { num, type PartArt } from '../art-types';
import { PinNames, PinStrip } from '../common/module';

const PINS = [0, 20, 40];

export const Art: PartArt = ({ props, state }) => {
  const wet = num(state['moisture'], num(props['moisture'], 30)) / 100;
  const board =
    'M-32 24H72Q78 24 78 30V120L70 132V286L58 302L46 286V136H-6V286L-18 302L-30 286V132L-38 120V30Q-38 24 -32 24z';
  return (
    <g>
      <path d="M-50 196Q-20 184 20 194T90 192V296Q90 304 82 304H-42Q-50 304 -50 296z" fill="#8A5A34" />
      <path
        d="M-50 196Q-20 184 20 194T90 192V296Q90 304 82 304H-42Q-50 304 -50 296z"
        fill="#2E1C10"
        opacity={0.65 * wet}
      />
      <PinStrip pins={PINS} up />
      <path d={board} fill="#1F2438" opacity=".22" transform="translate(3 6)" />
      <path d={board} fill="#12151A" transform="translate(0 3)" />
      <path d={board} fill="#2B313B" />
      <PinNames names={['VCC', 'GND', 'AO']} pins={PINS} y={74} />
      <rect x="-8" y="84" width="56" height="26" rx="3" fill="url(#art-chip)" />
      <g fill="none" stroke="#E3C56F" strokeWidth="9" strokeLinecap="round">
        <path d="M-18 146V276M58 146V276" />
      </g>
      <path d="M-48 226Q-20 216 20 224T88 222V296Q88 302 82 302H-42Q-48 302 -48 296z" fill="#8A5A34" opacity=".82" />
      <path
        d="M-48 226Q-20 216 20 224T88 222V296Q88 302 82 302H-42Q-48 302 -48 296z"
        fill="#2E1C10"
        opacity={0.65 * wet}
      />
      <g fill="#5E3A1E" opacity=".7">
        <circle cx="-34" cy="250" r="4" />
        <circle cx="14" cy="244" r="5" />
        <circle cx="34" cy="272" r="4" />
        <circle cx="74" cy="256" r="5" />
        <circle cx="-4" cy="280" r="4" />
      </g>
    </g>
  );
};
