import type { Kit } from '../common/kit';
import { polygon } from '../common/kit';

/** The bars of `Segments` in the drawing. */
const BARS: [number, number][][] = [
  [
    [20, -114],
    [60, -114],
    [52, -104],
    [28, -104],
  ],
  [
    [64, -110],
    [64, -66],
    [58, -61],
    [52, -68],
    [52, -100],
  ],
  [
    [64, -8],
    [64, -52],
    [58, -57],
    [52, -50],
    [52, -18],
  ],
  [
    [20, -4],
    [60, -4],
    [52, -14],
    [28, -14],
  ],
  [
    [16, -8],
    [16, -52],
    [22, -57],
    [28, -50],
    [28, -18],
  ],
  [
    [16, -110],
    [16, -66],
    [22, -61],
    [28, -68],
    [28, -100],
  ],
  [
    [24, -59],
    [30, -64],
    [50, -64],
    [56, -59],
    [50, -54],
    [30, -54],
  ],
];

/** Seven bars and a dot at the given place; the result takes how bright each one is. */
export function segments(
  kit: Kit,
  { x = 0, z = 0, y, scale = 1 }: { x?: number; z?: number; y: number; scale?: number },
): (levels: readonly number[]) => void {
  const paint = () => {
    const own = kit.ownPaint('#5a2a2a', 0.45);
    own.emissive.set('#ff3322');
    own.emissiveIntensity = 0;
    return own;
  };
  const paints = BARS.map((bar) => {
    const own = paint();
    const shape = polygon(bar.map(([px, pz]) => [x + px * scale, z + pz * scale] as const));
    kit.slab(shape, y - 1, 2, own, 0.3).castShadow = false;
    return own;
  });
  const dot = paint();
  kit.cyl(x + 75 * scale, z - 8 * scale, 5 * scale, y - 1, 2, dot).castShadow = false;
  return (levels) =>
    [...paints, dot].forEach((own, index) => {
      const level = Math.min(1, levels[index] ?? 0);
      own.color.set(level > 0 ? '#ff4433' : '#5a2a2a');
      own.emissiveIntensity = 1.3 * level;
    });
}
