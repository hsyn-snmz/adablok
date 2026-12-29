import { useRef, type PointerEvent } from 'react';
import { BreadboardArt } from '@parts/breadboard/art';
import { HOLES } from '@shared/circuit/breadboard';
import type { View } from './pages';

export const STRIPS = ['lower10', 'upper10', 'bottom+', 'bottom-'];

/** A breadboard on which the holes that belong together light up. */
export function HolesView({ view, strip, onPick }: { view: View; strip: string; onPick: (strip: string) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const pick = (event: PointerEvent) => {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const hole = HOLES.find((item) => Math.hypot(item.x - x, item.y - y) < 11);
    if (hole) onPick(hole.strip);
  };
  return (
    <svg ref={svg} className="holes" viewBox={view.join(' ')} aria-hidden="true" onPointerDown={pick}>
      <BreadboardArt />
      {HOLES.filter((hole) => hole.strip === strip).map((hole) => (
        <circle key={hole.id} cx={hole.x} cy={hole.y} r="8.5" className="hole-lit" />
      ))}
    </svg>
  );
}
