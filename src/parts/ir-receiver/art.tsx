import type { PartArt } from '../art-types';
import { Lead } from '../common/lead';

export const Art: PartArt = ({ state }) => (
  <g>
    <Lead d="M0 0V-34M20 0V-34M40 0V-34" />
    <rect x="-7" y="-84" width="58" height="56" rx="6" fill="#000" opacity=".2" />
    <path d="M-10 -32V-80Q-10 -88 -2 -88H42Q50 -88 50 -80V-32z" fill="#14171C" />
    <path d="M-8 -34V-79Q-8 -86 -1 -86H41Q48 -86 48 -79V-34z" fill="#2B303A" />
    <circle cx="20" cy="-60" r="20" fill="#0F1216" />
    <circle cx="20" cy="-61" r="18.500" fill="#3A3150" />
    <path
      d="M8 -65A14 14 0 0 1 17 -75"
      fill="none"
      stroke="#fff"
      strokeWidth="3.4"
      strokeLinecap="round"
      opacity=".6"
    />
    {Boolean(state['receiving']) && (
      <g>
        <circle cx="20" cy="-61" r="12" fill="#FF5A3C" opacity=".75" />
        <circle cx="20" cy="-61" r="60" fill="url(#art-gl_red)" />
      </g>
    )}
  </g>
);
