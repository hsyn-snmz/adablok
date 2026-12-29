/** What the Uno and the Mega have in common: their left side is the same. */

/** Sockets for wires, 20 apart, beginning at the corner of the first one. */
export function Header({ x, y, count, rows = 1 }: { x: number; y: number; count: number; rows?: number }) {
  const holes = Array.from({ length: count * rows }, (_, i) => ({
    left: x + 20 * (i % count),
    top: y + 20 * Math.floor(i / count),
  }));
  return (
    <>
      <rect x={x + 2} y={y + 4} width={20 * count} height={20 * rows + 1} rx="2" fill="#000" opacity="0.25" />
      <rect x={x} y={y} width={20 * count} height={20 * rows} rx="2" fill="url(#art-hdr)" />
      {holes.map(({ left, top }) => (
        <g key={`${left},${top}`} transform={`translate(${left} ${top})`} fill="none" strokeWidth="1">
          <path d="M1 19V1H19" stroke="#59616D" />
          <rect x="5" y="5" width="10" height="10" rx="1.2" fill="#07080A" />
          <path d="M5 15H15V5" stroke="#6A7380" />
          <path d="M7.6 7V13M12.4 7V13" stroke="#B9923F" strokeWidth="1.3" />
        </g>
      ))}
    </>
  );
}

/** USB socket, power socket, reset button and the parts between them. */
export function BoardLeft() {
  return (
    <>
      <circle cx="110" cy="20" r="15" fill="#0A6771" />
      <circle cx="110" cy="20" r="12.5" fill="#E9EAF4" />
      <path d="M99 22A11 11 0 0 1 113 9.4" fill="none" stroke="#1F2438" strokeWidth="2.6" opacity="0.28" />
      <circle cx="122" cy="398" r="15" fill="#0A6771" />
      <circle cx="122" cy="398" r="12.5" fill="#E9EAF4" />
      <path d="M111 400A11 11 0 0 1 125 387.4" fill="none" stroke="#1F2438" strokeWidth="2.6" opacity="0.28" />
      <rect x="-46" y="82" width="128" height="96" rx="5" fill="#1F2438" opacity="0.25" />
      <rect x="-50" y="74" width="126" height="96" rx="4" fill="url(#art-usb)" stroke="#7A838C" strokeWidth="1.2" />
      <rect x="-50" y="74" width="14" height="96" rx="4" fill="#fff" opacity="0.45" />
      <path d="M-36 75V169" stroke="#8B949D" strokeWidth="1.2" />
      <path d="M-20 100H44M-20 144H44" stroke="#8B949D" strokeWidth="1.3" />
      <path d="M-20 101.5H44M-20 145.5H44" stroke="#fff" strokeWidth="1.3" />
      <rect x="4" y="112" width="34" height="20" rx="3" fill="#A9B2BA" stroke="#7A838C" strokeWidth="1" />
      <path d="M6 131V114H36" fill="none" stroke="#5F6870" strokeWidth="1.5" />
      <rect x="58" y="70" width="12" height="7" rx="2" fill="#B4BCC4" />
      <rect x="58" y="167" width="12" height="7" rx="2" fill="#8E979F" />
      <rect x="-10" y="326" width="112" height="76" rx="6" fill="#1F2438" opacity="0.25" />
      <rect x="-15" y="318" width="112" height="74" rx="5" fill="url(#art-jack)" />
      <path d="M12 319V391" stroke="#000" strokeWidth="1.6" />
      <path d="M14 319V391" stroke="#6A7380" strokeWidth="1" />
      <path d="M-10 324H90" stroke="#8D97A5" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      <rect x="28" y="336" width="58" height="38" rx="19" fill="#0E1014" />
      <path d="M32 355A18 18 0 0 1 48 338H68" fill="none" stroke="#59616D" strokeWidth="1.6" />
      <rect x="26" y="10" width="50" height="46" rx="5" fill="#1F2438" opacity="0.25" />
      <rect x="23" y="6" width="50" height="46" rx="4" fill="url(#art-plate)" stroke="#7F8991" strokeWidth="1" />
      <circle cx="48" cy="29" r="14" fill="#59626B" />
      <circle cx="47.5" cy="28" r="12.5" fill="#C93A32" />
      <path
        d="M38.5 27A9.5 9.5 0 0 1 46 19"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.6"
      />
      <circle cx="137" cy="361" r="19" fill="#1F2438" opacity="0.25" />
      <rect x="114" y="336" width="40" height="40" rx="5" fill="#22262D" />
      <circle cx="134" cy="356" r="18" fill="url(#art-can)" stroke="#7F8991" strokeWidth="1" />
      <path d="M140 340A17 17 0 0 1 140 372z" fill="#2C3038" />
      <path d="M122 352A13 13 0 0 1 131 343.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="179" cy="361" r="19" fill="#1F2438" opacity="0.25" />
      <rect x="156" y="336" width="40" height="40" rx="5" fill="#22262D" />
      <circle cx="176" cy="356" r="18" fill="url(#art-can)" stroke="#7F8991" strokeWidth="1" />
      <path d="M182 340A17 17 0 0 1 182 372z" fill="#2C3038" />
      <path d="M164 352A13 13 0 0 1 173 343.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="30" y="252" width="62" height="10" rx="2" fill="url(#art-metal)" />
      <rect x="26" y="262" width="70" height="36" rx="3" fill="url(#art-chip)" />
      <rect x="34" y="297" width="9" height="12" rx="1.5" fill="url(#art-metalH)" />
      <rect x="57" y="297" width="9" height="12" rx="1.5" fill="url(#art-metalH)" />
      <rect x="80" y="297" width="9" height="12" rx="1.5" fill="url(#art-metalH)" />
      <rect x="112" y="238" width="28" height="60" rx="14" fill="#1F2438" opacity="0.25" />
      <rect x="109" y="234" width="28" height="60" rx="14" fill="url(#art-usb)" stroke="#7A838C" strokeWidth="1" />
      <rect x="114" y="240" width="18" height="48" rx="9" fill="none" stroke="#98A1AA" strokeWidth="1" />
      <rect x="104" y="156" width="5" height="8" fill="#D9DEE3" />
      <rect x="104" y="210" width="5" height="8" fill="#D9DEE3" />
      <rect x="113" y="156" width="5" height="8" fill="#D9DEE3" />
      <rect x="113" y="210" width="5" height="8" fill="#D9DEE3" />
      <rect x="122" y="156" width="5" height="8" fill="#D9DEE3" />
      <rect x="122" y="210" width="5" height="8" fill="#D9DEE3" />
      <rect x="131" y="156" width="5" height="8" fill="#D9DEE3" />
      <rect x="131" y="210" width="5" height="8" fill="#D9DEE3" />
      <rect x="140" y="156" width="5" height="8" fill="#D9DEE3" />
      <rect x="140" y="210" width="5" height="8" fill="#D9DEE3" />
      <rect x="149" y="156" width="5" height="8" fill="#D9DEE3" />
      <rect x="149" y="210" width="5" height="8" fill="#D9DEE3" />
      <rect x="98" y="163" width="60" height="48" rx="3" fill="url(#art-chip)" />
      <circle cx="106" cy="171" r="2.6" fill="#6A7380" />
    </>
  );
}

/** The names of the lights beside the pins. */
export function LightMarks() {
  return (
    <>
      <rect x="202" y="97" width="20" height="10" rx="1.5" fill="#E6EAED" />
      <text x="196" y="107" textAnchor="end" fontSize="14" fontWeight="600" fill="#fff">
        L
      </text>
      <rect x="202" y="125" width="20" height="10" rx="1.5" fill="#E6EAED" />
      <text x="196" y="135" textAnchor="end" fontSize="14" fontWeight="600" fill="#fff">
        TX
      </text>
      <rect x="202" y="147" width="20" height="10" rx="1.5" fill="#E6EAED" />
      <text x="196" y="157" textAnchor="end" fontSize="14" fontWeight="600" fill="#fff">
        RX
      </text>
      <rect x="476" y="137" width="20" height="10" rx="1.5" fill="#E6EAED" />
      <text x="470" y="147" textAnchor="end" fontSize="14" fontWeight="600" fill="#fff">
        ON
      </text>
    </>
  );
}

export function BoardLight({ x, y, color, on }: { x: number; y: number; color: string; on: number }) {
  return (
    <>
      <rect x={x} y={y} width="11" height="10" rx="1" fill="#F5E3A6" />
      {on > 0 && (
        <g opacity={on}>
          <circle cx={x + 5.5} cy={y + 5} r="22" fill={color} opacity=".28" />
          <rect x={x} y={y} width="11" height="10" rx="1" fill={color} />
        </g>
      )}
    </>
  );
}
