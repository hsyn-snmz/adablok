import type { LiveState } from '@parts/art-types';
import { BreadboardArt } from '@parts/breadboard/art';
import { ButtonArt } from '@parts/button/art';
import { BuzzerArt } from '@parts/buzzer/art';
import { LedArt } from '@parts/led/art';
import { ResistorArt } from '@parts/resistor/art';
import { UnoArt } from '@parts/uno/art';
import { WireArt } from '@parts/common/wire';
import { CircuitPicture } from '../circuit/circuit-picture';
import { EXAMPLES } from './examples';

export function NewProjectDoorArt() {
  return (
    <svg viewBox="-52 -8 466 436" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
      <g transform="rotate(-6 270 210)">
        <UnoArt power={false} />
      </g>
    </svg>
  );
}

const FIRST = EXAMPLES.find(({ id }) => id === 'led')!.project;
const SHINING: ReadonlyMap<string, LiveState> = new Map([['led1', { brightness: 1 }]]);
/** The wide picture for somebody without projects: a small circuit that works. */
export function FirstProjectDoorArt() {
  return (
    <svg viewBox="-20 130 700 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g transform="rotate(-5 330 300)">
        <CircuitPicture circuit={FIRST} states={SHINING} />
      </g>
    </svg>
  );
}

export function TasksDoorArt() {
  return (
    <svg viewBox="10 0 414 316" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      {/* The middle one stands in front. */}
      {(
        [
          ['red', 40, 1.75],
          ['green', 307, 1.75],
          ['yellow', 156, 2.55],
        ] as const
      ).map(([color, x, scale]) => (
        <g key={color} transform={`translate(${x} 330) scale(${scale})`}>
          <LedArt color={color} />
        </g>
      ))}
    </svg>
  );
}

export function ExamplesDoorArt() {
  return (
    <svg viewBox="0 0 414 316" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      <g transform="translate(34 104) rotate(-5) scale(.68)">
        <g transform="translate(0 0)">
          <BreadboardArt />
          <WireArt
            points={[
              { x: 235, y: 312 },
              { x: 235, y: 500 },
            ]}
            color="#E8670F"
          />
          <WireArt
            points={[
              { x: 275, y: 312 },
              { x: 275, y: 500 },
            ]}
            color="#343A46"
          />
          <WireArt
            points={[
              { x: 335, y: 312 },
              { x: 335, y: 500 },
            ]}
            color="#C43B8E"
          />
          <WireArt
            points={[
              { x: 435, y: 312 },
              { x: 435, y: 500 },
            ]}
            color="#0F9A82"
          />
          <WireArt
            points={[
              { x: 475, y: 312 },
              { x: 475, y: 500 },
            ]}
            color="#343A46"
          />
          <g transform="translate(95 292)">
            <ResistorArt />
          </g>
          <g transform="translate(195 272)">
            <LedArt brightness={1} />
          </g>
          <g transform="translate(275 252)">
            <BuzzerArt playing />
          </g>
          <g transform="translate(435 172)">
            <ButtonArt />
          </g>
        </g>
      </g>
    </svg>
  );
}

export function LibraryDoorArt() {
  return (
    <svg viewBox="6 106 288 194" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      <g transform="translate(150 190)">
        <path d="M0 104Q-60 72 -132 88V-34Q-60 -50 0 -18Q60 -50 132 -34V88Q60 72 0 104z" fill="#6E1A10" />
        <path d="M0 90Q-56 60 -122 74V-44Q-56 -58 0 -28z" fill="#fff" />
        <path d="M0 90Q56 60 122 74V-44Q56 -58 0 -28z" fill="#F1F4FA" />
        <path d="M0 -28V90" stroke="#C9D0DC" strokeWidth="3" />
        <g transform="translate(-82 58) scale(.88)">
          <LedArt brightness={1} />
        </g>
        <path
          d="M24 -14Q62 -30 100 -26M24 12Q62 -4 100 0M24 38Q62 22 84 25"
          fill="none"
          stroke="#AEB7C8"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
