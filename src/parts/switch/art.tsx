import type { PartArt } from '../art-types';
import { Lead } from '../common/lead';

export const Art: PartArt = ({ state }) => {
  const x = state['on'] ? -6 : 22;
  return (
    <g>
      <Lead d="M0 0V-22M20 0V-22M40 0V-22" />
      <rect x="-26" y="-56" width="92" height="38" rx="4" fill="#000" opacity=".2" transform="translate(2 4)" />
      <rect x="-28" y="-58" width="96" height="40" rx="5" fill="url(#art-usb)" stroke="#7F8991" />
      <circle cx="-20" cy="-38" r="4" fill="#7C858D" />
      <circle cx="60" cy="-38" r="4" fill="#7C858D" />
      <rect x="-12" y="-52" width="64" height="26" rx="4" fill="#1A1D23" />
      <g style={{ transition: 'transform .12s' }} transform={`translate(${x} 0)`}>
        <rect x="-4" y="-64" width="32" height="36" rx="5" fill="#0E1116" />
        <rect x="-4" y="-66" width="32" height="34" rx="5" fill="url(#art-bz)" />
        <path d="M4 -58V-40M12 -58V-40M20 -58V-40" stroke="#fff" strokeWidth="2.2" opacity=".3" />
      </g>
    </g>
  );
};
