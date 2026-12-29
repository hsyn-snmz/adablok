import type { ProbeColor } from '../stores/voltmeter';

export const PROBE_COLORS = {
  red: ['#D9362B', '#8E1C14', '#F59A92'],
  black: ['#343A46', '#14171D', '#8D97A5'],
} as const;
/** A probe whose metal tip is at the origin. */
export function ProbeArt({ color }: { color: ProbeColor }) {
  const [face, edge, light] = PROBE_COLORS[color];
  return (
    <g transform={`rotate(${color === 'red' ? 32 : -32})`}>
      <path d="M0 0L-2.600 -9V-34H2.600V-9Z" fill="url(#art-metalH)" stroke="#69727B" strokeWidth=".8" />
      <rect x="-7" y="-116" width="14" height="84" rx="6" fill={face} stroke={edge} strokeWidth="1.500" />
      <rect x="-10" y="-46" width="20" height="8" rx="4" fill={face} stroke={edge} strokeWidth="1.500" />
      <path d="M-3.500 -110V-52" stroke={light} strokeWidth="2.200" strokeLinecap="round" opacity=".8" />
    </g>
  );
}

/** End of the handle of a probe whose tip is at a point: the cable begins there. */
export function probeTail(color: ProbeColor, tip: { x: number; y: number }, scale = 1): { x: number; y: number } {
  const angle = ((color === 'red' ? 32 : -32) * Math.PI) / 180;
  return { x: tip.x + 116 * scale * Math.sin(angle), y: tip.y - 116 * scale * Math.cos(angle) };
}

/** The voltmeter with its probes as a small picture. */
export function VoltmeterPicture({ size }: { size: number }) {
  return (
    <svg width={size} height={size * 0.78} viewBox="0 0 200 156" aria-hidden="true">
      <path d="M52 92C44 150 96 150 104 100M80 92C84 150 150 146 160 60" fill="none" stroke="#343A46" strokeWidth="5" />
      <path d="M80 92C84 150 150 146 160 60" fill="none" stroke="#D9362B" strokeWidth="5" />
      <rect x="22" y="8" width="88" height="112" rx="13" fill="#F3B400" stroke="#A97B00" strokeWidth="2" />
      <rect x="32" y="18" width="68" height="32" rx="6" fill="#CFE0BD" stroke="#8FA17C" />
      <text x="94" y="42" textAnchor="end" fontSize="22" fontWeight="600" fill="#17230F">
        5.0
      </text>
      <circle cx="66" cy="78" r="19" fill="#343A46" />
      <path d="M66 78V63" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <circle cx="52" cy="108" r="5" fill="#343A46" />
      <circle cx="80" cy="108" r="5" fill="#D9362B" />
      <g transform="translate(128 148) scale(.9)">
        <ProbeArt color="red" />
      </g>
    </svg>
  );
}
