import { num, type PartArt } from '../art-types';
import { Lead } from '../common/lead';

/** The yellow motor of simple robot cars, with its wheel on the shaft. */
export const Art: PartArt = ({ state }) => (
  <g>
    <Lead d="M0 0V-24M40 0V-24" />
    <rect x="-24" y="-332" width="96" height="318" rx="16" fill="#000" opacity=".2" />
    {/* The motor under its clear cap. */}
    <rect x="-16" y="-112" width="72" height="88" rx="10" fill="url(#art-metalH)" stroke="#6E7881" strokeWidth="1.4" />
    <rect
      x="-22"
      y="-74"
      width="84"
      height="56"
      rx="14"
      fill="#EAF0F4"
      stroke="#9BA4AD"
      strokeWidth="1.4"
      opacity=".8"
    />
    <path d="M-14 -66V-34" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".9" />
    <rect x="-20" y="-132" width="80" height="38" rx="5" fill="#E3A500" stroke="#A66C00" strokeWidth="1.4" />
    {/* The box with the gears. */}
    <rect x="11" y="-340" width="18" height="24" rx="4" fill="#F7B90F" stroke="#A66C00" strokeWidth="1.4" />
    <circle cx="20" cy="-331" r="4" fill="#7A5200" />
    <rect x="-28" y="-322" width="96" height="206" rx="14" fill="#F7B90F" stroke="#A66C00" strokeWidth="1.6" />
    <path d="M-21 -130V-306Q-21 -315 -11 -315H48" fill="none" stroke="#FFE27A" strokeWidth="4" strokeLinecap="round" />
    {[-14, 54].map((x) => (
      <g key={x}>
        <circle cx={x} cy="-130" r="7" fill="url(#art-can)" stroke="#6E7881" />
        <path d={`M${x - 4} -130H${x + 4}M${x} -134V-126`} stroke="#4B535C" strokeWidth="2" />
      </g>
    ))}
    <g transform="translate(20 -220)">
      <circle cx="3" cy="6" r="78" fill="#000" opacity=".18" />
      <g transform={`rotate(${num(state['angle'])})`}>
        <circle r="67" fill="none" stroke="#23272E" strokeWidth="22" />
        <circle r="73" fill="none" stroke="#4A505B" strokeWidth="8" strokeDasharray="7 8.3" />
        <circle r="54" fill="none" stroke="#FFD35C" strokeWidth="7" />
        <circle r="50" fill="none" stroke="#A66C00" strokeWidth="1.4" />
        {[0, 60, 120, 180, 240, 300].map((turn) => (
          <rect
            key={turn}
            x="-5"
            y="-52"
            width="10"
            height="40"
            transform={`rotate(${turn})`}
            fill={turn === 0 ? '#D9362B' : '#FFD35C'}
            stroke={turn === 0 ? '#8E0F14' : '#A66C00'}
            strokeWidth="1.4"
          />
        ))}
        <circle r="17" fill="#FFD35C" stroke="#A66C00" strokeWidth="1.6" />
        <path d="M-8 -5H8V5H-8z" fill="#fff" stroke="#9BA4AD" strokeWidth="1.4" />
      </g>
    </g>
  </g>
);
