import { num, type PartArt } from '../art-types';
import { Lead } from '../common/lead';

export const LED_COLORS = {
  red: { light: '#FF9C8F', dark: '#8E0F14', body: '#E8332A' },
  yellow: { light: '#FFF0A3', dark: '#A86400', body: '#F7B90F' },
  green: { light: '#A9F0B8', dark: '#0A5A2C', body: '#22A654' },
  blue: { light: '#A9CBFF', dark: '#0E2F86', body: '#2B66E0' },
} as const;
export type LedColor = keyof typeof LED_COLORS;

export interface LedArtProps {
  color?: LedColor;
  /** 0 is off, 1 is normal light, up to 1.5 when the resistor is missing. */
  brightness?: number;
}

export function LedArt({ color = 'red', brightness = 0 }: LedArtProps) {
  const { light, dark } = LED_COLORS[color];
  const level = Math.min(1, brightness);
  const tooBright = Math.max(0, brightness - 1);
  return (
    <g>
      {level > 0 && <circle cx="20" cy="-84" r={112 + 60 * tooBright} fill={`url(#art-gl_${color})`} opacity={level} />}
      <Lead d="M0 0V-18Q0 -27 6 -31Q12 -35 12 -44V-50" />
      <Lead d="M40 0V-18Q40 -27 34 -31Q28 -35 28 -44V-50" />
      <ellipse cx="24" cy="-41" rx="25" ry="5" fill="#000" opacity=".16" />
      <path
        d="M-6 -57Q-6 -60 -3 -60H40Q46 -60 46 -54V-51Q46 -44 38 -44H-3Q-6 -44 -6 -47z"
        fill={`url(#art-fl_${color})`}
        stroke={dark}
        strokeWidth="1.2"
      />
      <path
        d="M-3 -57.5H40Q43.5 -57.5 43.5 -54"
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
        opacity=".55"
        strokeLinecap="round"
      />
      <path
        d="M-2 -58V-94A22 22 0 0 1 42 -94V-58Q20 -53 -2 -58z"
        fill={`url(#art-led_${color})`}
        stroke={dark}
        strokeWidth="1.2"
      />
      <g fill={dark} opacity=".55">
        <path d="M8 -56V-73L5 -82Q14 -87 23 -82L20 -76L14 -71V-56z" />
        <path d="M27 -56V-80Q30 -84 33 -80V-56z" />
      </g>
      <path d="M14 -83Q22 -95 30 -82" fill="none" stroke={light} opacity=".8" />
      <rect x="11.5" y="-86" width="5" height="3" rx=".8" fill="#fff" opacity=".85" />
      {level > 0 && <circle cx="18" cy="-86" r={27 + 14 * tooBright} fill={`url(#art-on_${color})`} opacity={level} />}
      <g fill="none" stroke="#fff" strokeLinecap="round">
        <path d="M4 -64V-94A16 16 0 0 1 14 -109" strokeWidth="5" opacity=".62" />
        <path d="M37.5 -66V-92" strokeWidth="1.8" opacity=".3" />
      </g>
      <circle cx="21" cy="-111" r="2.3" fill="#fff" opacity=".7" />
      <path
        d="M4 -60.5Q20 -57 36 -60.5"
        fill="none"
        stroke={light}
        strokeWidth="1.8"
        opacity=".7"
        strokeLinecap="round"
      />
    </g>
  );
}

export const Art: PartArt = ({ props, state }) => (
  <LedArt color={props['color'] as LedColor} brightness={num(state['brightness'])} />
);
