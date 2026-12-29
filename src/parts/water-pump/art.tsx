import { num, type PartArt } from '../art-types';

const HOSE = 'M20 -156V-214Q20 -244 50 -244H86Q116 -244 116 -214V-206';

/** A small pump with a clear hose; water runs out of the hose while it works. */
export const Art: PartArt = ({ state }) => {
  const on = state['on'] === true;
  return (
    <g>
      <path d="M0 0V-30Q0 -42 8 -48" fill="none" stroke="#23272E" strokeWidth="8" strokeLinecap="round" />
      <path d="M40 0V-30Q40 -42 32 -48" fill="none" stroke="#D9362B" strokeWidth="8" strokeLinecap="round" />
      <path d="M0 2V-12M40 2V-12" stroke="#C9D0D6" strokeWidth="6" strokeLinecap="round" />
      <g fill="none" strokeLinecap="butt">
        <path d={HOSE} stroke="#8FA3B3" strokeWidth="20" />
        <path d={HOSE} stroke="#E6EEF4" strokeWidth="16" />
        {on && <path d={HOSE} stroke="#3E9BEF" strokeWidth="12" />}
        {on && (
          <path
            d={HOSE}
            stroke="#BFE1FF"
            strokeWidth="4"
            strokeDasharray="10 14"
            strokeDashoffset={-num(state['flow'])}
          />
        )}
      </g>
      {on && (
        <g fill="none" strokeLinecap="round">
          <path d="M116 -204V-34" stroke="#3E9BEF" strokeWidth="11" />
          <path
            d="M116 -200V-38"
            stroke="#BFE1FF"
            strokeWidth="4"
            strokeDasharray="10 14"
            strokeDashoffset={-num(state['flow'])}
          />
          <ellipse cx="116" cy="-26" rx="30" ry="9" fill="#3E9BEF" />
          <ellipse cx="116" cy="-28" rx="17" ry="4" fill="#BFE1FF" />
        </g>
      )}
      <rect x="-33" y="-134" width="112" height="92" rx="16" fill="#000" opacity=".2" />
      <rect x="8" y="-160" width="24" height="32" rx="3" fill="#D5DCE3" stroke="#8D969F" strokeWidth="1.4" />
      <rect x="-36" y="-138" width="112" height="92" rx="16" fill="#F1F4F6" stroke="#8D969F" strokeWidth="1.6" />
      <path d="M-26 -62V-116Q-26 -128 -14 -128H54" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <circle cx="20" cy="-92" r="31" fill="#D5DCE3" stroke="#8D969F" strokeWidth="1.4" />
      <path d="M20 -114C32 -98 36 -92 36 -85A16 16 0 0 1 4 -85C4 -92 8 -98 20 -114z" fill="#3E9BEF" stroke="#1F62B5" />
      <path d="M11 -85Q11 -78 17 -76" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
};
