import { num, type PartArt } from '../art-types';
import { Lead } from '../common/lead';

const RANGE = 270;

export const Art: PartArt = ({ props, state }) => (
  <g>
    <Lead d="M0 0V-34M40 0V-34M80 0V-34" />
    <rect x="-20" y="-40" width="120" height="20" rx="3" fill="#B98955" stroke="#7C5528" />
    <circle cx="43" cy="-78" r="62" fill="#000" opacity=".2" />
    <circle cx="40" cy="-82" r="62" fill="url(#art-plate)" stroke="#7F8991" strokeWidth="1.4" />
    <path
      d="M-10 -96A52 52 0 0 1 30 -133"
      fill="none"
      stroke="#fff"
      strokeWidth="3"
      strokeLinecap="round"
      opacity=".8"
    />
    {Array.from({ length: 11 }, (_, index) => (
      <path
        key={index}
        d="M40 -139V-132"
        stroke="#4B535C"
        strokeWidth="2.4"
        transform={`rotate(${-RANGE / 2 + (RANGE / 10) * index} 40 -82)`}
      />
    ))}
    <circle cx="42" cy="-79" r="42" fill="#000" opacity=".25" />
    <g transform={`rotate(${-RANGE / 2 + (RANGE / 100) * num(state['turn'], num(props['turn'], 50))} 40 -82)`}>
      <circle cx="40" cy="-82" r="41" fill="#1B1F27" />
      <circle cx="40" cy="-82" r="35" fill="#3A4150" />
      <path d="M40 -120V-98" stroke="#FFD35C" strokeWidth="6" strokeLinecap="round" />
    </g>
    <path
      d="M12 -92A30 30 0 0 1 34 -111"
      fill="none"
      stroke="#fff"
      strokeWidth="3.5"
      strokeLinecap="round"
      opacity=".3"
    />
  </g>
);
