import type { Box } from '@parts/types';
import type { Point } from '@shared/circuit/geometry';

/** Pixels per circuit unit at 100 %. The whole start circuit fits a small window at this size. */
export const BASE_SCALE = 0.664;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 4;

/** `x` and `y` are the pixel position of the circuit origin. This file is the only place that converts between the two. */
export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

export const scaleOf = (view: Viewport) => view.zoom * BASE_SCALE;
export const toCircuit = (view: Viewport, screen: Point): Point => ({
  x: (screen.x - view.x) / scaleOf(view),
  y: (screen.y - view.y) / scaleOf(view),
});
export const toScreen = (view: Viewport, point: Point): Point => ({
  x: point.x * scaleOf(view) + view.x,
  y: point.y * scaleOf(view) + view.y,
});
export const transformOf = (view: Viewport) => `translate(${view.x} ${view.y}) scale(${scaleOf(view)})`;

/** Zooms so that the point under the pointer stays where it is. */
export function zoomAt(view: Viewport, screen: Point, zoom: number): Viewport {
  const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
  const point = toCircuit(view, screen);
  const scale = next * BASE_SCALE;
  return { zoom: next, x: screen.x - point.x * scale, y: screen.y - point.y * scale };
}

/** Shows a box in the middle of the area. */
export function fitBox(box: Box, width: number, height: number, maxZoom = 1.6, margin = 40): Viewport {
  const fitted = Math.min((width - 2 * margin) / box.width, (height - 2 * margin) / box.height) / BASE_SCALE;
  const zoom = Math.min(maxZoom, Math.max(MIN_ZOOM, fitted));
  const scale = zoom * BASE_SCALE;
  return {
    zoom,
    x: width / 2 - (box.x + box.width / 2) * scale,
    y: height / 2 - (box.y + box.height / 2) * scale,
  };
}

/** Pixels for each pixel of the normal text size; the buttons on the circuit grow with the text. */
export const textScale = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;

/** Shows all things as large as possible without any of them lying under a button (`covered`, in pixels). */
export function fitAround(
  things: Box[],
  width: number,
  height: number,
  covered: Box[],
  maxZoom: number,
  margin = 18,
): Viewport {
  const all = unionBox(things);
  const best = fitBox(all, width, height, maxZoom, margin);
  // Tried from the middle to the edges.
  const shifts = [0, -0.25, 0.25, -0.5, 0.5, -0.75, 0.75, -1, 1];
  for (let zoom = best.zoom; zoom >= Math.max(MIN_ZOOM, best.zoom * 0.7); zoom *= 0.975) {
    const scale = zoom * BASE_SCALE;
    const spare = [width, height].map((side, index) =>
      Math.max(0, (side - 2 * margin - (index === 0 ? all.width : all.height) * scale) / 2),
    ) as [number, number];
    for (const down of shifts)
      for (const right of shifts) {
        const x = width / 2 - (all.x + all.width / 2) * scale + right * spare[0];
        const y = height / 2 - (all.y + all.height / 2) * scale + down * spare[1];
        const hidden = things.some((thing) =>
          covered.some(
            (box) =>
              thing.x * scale + x < box.x + box.width &&
              (thing.x + thing.width) * scale + x > box.x &&
              thing.y * scale + y < box.y + box.height &&
              (thing.y + thing.height) * scale + y > box.y,
          ),
        );
        if (!hidden) return { zoom, x, y };
      }
  }
  return best;
}

/** Boxes of the parts and of every straight piece of the wires. */
export function thingsOf(parts: Box[], paths: Iterable<Point[]>): Box[] {
  const pieces = [...paths].flatMap((points) =>
    points.slice(1).map((end, index) => {
      const start = points[index]!;
      return {
        x: Math.min(start.x, end.x) - 6,
        y: Math.min(start.y, end.y) - 6,
        width: Math.abs(start.x - end.x) + 12,
        height: Math.abs(start.y - end.y) + 12,
      };
    }),
  );
  return [...parts, ...pieces];
}

export function unionBox(boxes: Box[]): Box {
  if (boxes.length === 0) return { x: 0, y: 0, width: 100, height: 100 };
  const x = Math.min(...boxes.map((box) => box.x));
  const y = Math.min(...boxes.map((box) => box.y));
  return {
    x,
    y,
    width: Math.max(...boxes.map((box) => box.x + box.width)) - x,
    height: Math.max(...boxes.map((box) => box.y + box.height)) - y,
  };
}
