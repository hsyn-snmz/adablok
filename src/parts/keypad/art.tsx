import type { PartArt } from '../art-types';
import { BOTTOM, isDigit, isSmall, shapeOf } from './keys';

export const Art: PartArt = ({ props, state }) => {
  const { body, keys } = shapeOf(props);
  const pressed = Array.isArray(state['pressed']) ? (state['pressed'] as string[]) : [];
  const pins = Array.from({ length: isSmall(props) ? 7 : 8 }, (_, index) => index * 20);
  const right = pins.at(-1)! + 10;
  return (
    <g>
      {/* The flat cable with its copper lines, and the plug. */}
      <rect x="-10" y={BOTTOM - 10} width={right + 10} height={-BOTTOM - 24} fill="#C9CFDA" stroke="#8D97A5" />
      {pins.map((x) => (
        <path key={x} d={`M${x} ${BOTTOM - 8}V-36`} stroke="#8D97A5" strokeWidth="5" />
      ))}
      <rect x="-10" y="-40" width={right + 10} height="44" rx="3" fill="url(#art-hdr)" stroke="#0F1216" />
      {pins.map((x) => (
        <rect key={x} x={x - 5} y="-8" width="10" height="10" rx="1.500" fill="#0B0D11" stroke="#D9B45B" />
      ))}
      <rect
        x={body.x + 3}
        y={body.y + 6}
        width={body.width}
        height={body.height}
        rx="16"
        fill="#1F2438"
        opacity=".22"
      />
      <rect {...body} rx="16" fill="#1B2130" stroke="#0E121B" strokeWidth="2" />
      <rect
        x={body.x + 8}
        y={body.y + 8}
        width={body.width - 16}
        height={body.height - 16}
        rx="11"
        fill="none"
        stroke="#5A6785"
        strokeWidth="2"
      />
      {keys.map(({ label, box }) => {
        const down = pressed.includes(label);
        return (
          <g key={label} transform={down ? 'translate(0 2)' : undefined}>
            <rect {...box} rx="12" fill={isDigit(label) ? '#2B72D6' : '#CF3A32'} stroke="#fff" strokeWidth="3" />
            {down && <rect {...box} rx="12" fill="#fff" opacity=".45" />}
            <text
              x={box.x + box.width / 2}
              y={box.y + box.height / 2 + (label === '*' ? 27 : 16)}
              fill="#fff"
              fontFamily="'Lexend Variable', sans-serif"
              fontWeight="600"
              fontSize={label === '*' ? 60 : 46}
              textAnchor="middle"
            >
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
};
