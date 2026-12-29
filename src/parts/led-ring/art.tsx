import type { PartArt } from '../art-types';
import { PinNames, PinStrip } from '../common/module';

const PINS = [0, 20, 40];
const MIDDLE = { x: 20, y: -122 };
/** The first light is at the top; the others follow clockwise. */
const PLACES = Array.from({ length: 8 }, (_, index) => {
  const turn = (index * Math.PI) / 4;
  return { x: MIDDLE.x + 64 * Math.sin(turn), y: MIDDLE.y - 64 * Math.cos(turn), angle: index * 45 };
});

export const Art: PartArt = ({ state }) => {
  const pixels = Array.isArray(state['pixels']) ? (state['pixels'] as number[]) : [];
  const lights = PLACES.map((place, index) => {
    const parts = [0, 1, 2].map((color) => pixels[index * 3 + color] ?? 0);
    const most = Math.max(...parts);
    // Only the proportion makes the colour. The eye sees weak light as fairly bright.
    const share = parts.map((value) => Math.round(45 + (210 * value) / (most || 1)));
    return { ...place, color: `rgb(${share.join(' ')})`, level: Math.pow(most, 0.4) };
  });
  return (
    <g>
      <rect x="-8" y="-46" width="58" height="24" rx="5" fill="#0C0F14" />
      <PinStrip pins={PINS} />
      <circle cx={MIDDLE.x + 3} cy={MIDDLE.y + 6} r="64" fill="none" stroke="#1F2438" strokeWidth="44" opacity=".2" />
      <circle cx={MIDDLE.x} cy={MIDDLE.y + 3} r="64" fill="none" stroke="#0C0F14" strokeWidth="44" />
      <circle cx={MIDDLE.x} cy={MIDDLE.y} r="64" fill="none" stroke="#2B313B" strokeWidth="44" />
      <circle cx={MIDDLE.x} cy={MIDDLE.y} r="85" fill="none" stroke="#6B7482" strokeWidth="1.4" opacity=".7" />
      <rect x="-8" y="-46" width="56" height="22" rx="4" fill="#2B313B" />
      <PinNames names={['GND', '5V', 'DI']} pins={PINS} y={-26} />
      {lights.map(({ x, y, angle, color, level }) => (
        <g key={angle} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <rect x="-14" y="-14" width="28" height="28" rx="3" fill="#F3F5F9" stroke="#8D97A5" />
          <circle r="10.5" fill="#DDE2EA" stroke="#A9B2C0" />
          {level > 0 && <circle r="10.5" fill={color} opacity={0.35 + 0.65 * level} />}
          <path d="M-14 -8V-14H-8z" fill="#8D97A5" />
        </g>
      ))}
      {lights.map(
        ({ x, y, angle, color, level }) =>
          level > 0 && (
            <g key={angle} fill={color} opacity={level}>
              <circle cx={x} cy={y} r="34" opacity=".14" />
              <circle cx={x} cy={y} r="25" opacity=".22" />
              <circle cx={x} cy={y} r="17" opacity=".3" />
              <circle cx={x} cy={y} r="5" fill="#fff" opacity=".85" />
            </g>
          ),
      )}
    </g>
  );
};
