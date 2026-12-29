/** Current of an LED with a 330 Ω resistor; it looks fully lit. */
const NORMAL = 0.0085;
const TOO_MUCH = 0.025;

/** How bright an LED looks: 0 is dark, 1 is normal, more means too much current. */
export function ledBrightness(amperes: number): number {
  if (amperes < 1e-5) return 0;
  // Eyes notice small lights well, so brightness grows quickly at first.
  const level = Math.min(1, (amperes / NORMAL) ** 0.5);
  const extra = Math.min(0.5, Math.max(0, amperes - TOO_MUCH) / 0.08);
  return Math.round((level + extra) * 100) / 100;
}
