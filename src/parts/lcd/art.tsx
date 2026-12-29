import { memo } from 'react';
import type { PartArt } from '../art-types';
import { Pcb, PinNames, PinStrip } from '../common/module';
import { columnsOf } from './letters';

const PINS = [0, 20, 40, 60];
const LEFT = 52;
const TOP = -200;
const LETTER = 28.6;
const LINE = 47;
const DOT = 4.7;

const Case = memo(function Case() {
  return (
    <g>
      <PinStrip pins={PINS} />
      <Pcb
        x={-36}
        y={-286}
        width={624}
        height={262}
        color="green"
        holes={[
          [-18, -268],
          [570, -268],
          [-18, -44],
          [570, -44],
        ]}
      />
      <PinNames names={['GND', 'VCC', 'SDA', 'SCL']} pins={PINS} y={-28} />
      <rect x="6" y="-250" width="540" height="186" rx="6" fill="#000" opacity=".3" transform="translate(3 6)" />
      <rect x="6" y="-250" width="540" height="186" rx="6" fill="url(#art-bz)" />
      <path d="M9 -68V-242Q9 -247 14 -247H540" fill="none" stroke="#9AA4B4" strokeWidth="2" opacity=".7" />
    </g>
  );
});

export const Art: PartArt = ({ state }) => {
  const light = state['light'] === undefined || Boolean(state['light']);
  const rows = (state['rows'] as number[][] | undefined) ?? [];
  const shapes = (state['shapes'] as number[] | undefined) ?? [];
  const cursor = state['cursor'] as { row: number; column: number; blink: boolean } | null | undefined;
  // All lit dots are one path; hundreds of single squares would be slow.
  let dots = '';
  rows.forEach((row, line) =>
    row.forEach((code, column) =>
      columnsOf(code, shapes).forEach((bits, x) => {
        for (let y = 0; y < 8; y++)
          if ((bits >> y) & 1)
            dots += `M${(LEFT + column * LETTER + x * DOT).toFixed(1)} ${(TOP + line * LINE + y * DOT).toFixed(1)}h4v4h-4z`;
      }),
    ),
  );
  return (
    <g>
      <Case />
      <rect x="28" y="-226" width="496" height="138" rx="4" fill={light ? '#2A50E8' : '#1B2A5E'} />
      <rect x="28" y="-226" width="496" height="138" rx="4" fill="url(#art-shade)" opacity=".35" />
      <g fill="#000" opacity={light ? 0.13 : 0.2}>
        {[0, 1].flatMap((line) =>
          Array.from({ length: 16 }, (_, column) => (
            <rect
              key={`${line} ${column}`}
              x={LEFT + column * LETTER - 1}
              y={TOP + line * LINE - 1}
              width="25"
              height="39"
            />
          )),
        )}
      </g>
      {dots && <path d={dots} fill={light ? '#F4F8FF' : '#5E74B8'} />}
      {cursor && cursor.column >= 0 && cursor.column < 16 && (
        <rect
          className={cursor.blink ? 'lcd-blink' : undefined}
          x={LEFT + cursor.column * LETTER}
          y={TOP + cursor.row * LINE + (cursor.blink ? 0 : 7 * DOT)}
          width="23"
          height={cursor.blink ? 37 : 4}
          fill="#F4F8FF"
        />
      )}
    </g>
  );
};
