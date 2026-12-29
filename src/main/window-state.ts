import { z } from 'zod';

export const MIN_WIDTH = 1366;
export const MIN_HEIGHT = 768;

export const windowStateSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  maximized: z.boolean(),
});
export type WindowState = z.infer<typeof windowStateSchema>;

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Fits the remembered window into the screens that exist now. */
export function fitWindow(state: WindowState | null, screens: Area[], primary: Area) {
  const overlap = (area: Area) =>
    state === null
      ? 0
      : Math.max(0, Math.min(state.x + state.width, area.x + area.width) - Math.max(state.x, area.x)) *
        Math.max(0, Math.min(state.y + state.height, area.y + area.height) - Math.max(state.y, area.y));
  const best = screens.reduce((a, b) => (overlap(b) > overlap(a) ? b : a), primary);
  const area = overlap(best) > 0 ? best : primary;

  const minWidth = Math.min(MIN_WIDTH, area.width);
  const minHeight = Math.min(MIN_HEIGHT, area.height);
  const width = Math.min(area.width, Math.max(minWidth, state?.width ?? MIN_WIDTH));
  const height = Math.min(area.height, Math.max(minHeight, state?.height ?? MIN_HEIGHT));
  const visible = state !== null && overlap(best) > 0;
  const x = visible
    ? Math.min(Math.max(state.x, area.x), area.x + area.width - width)
    : area.x + Math.round((area.width - width) / 2);
  const y = visible
    ? Math.min(Math.max(state.y, area.y), area.y + area.height - height)
    : area.y + Math.round((area.height - height) / 2);
  return { x, y, width, height, minWidth, minHeight };
}

/** Screens smaller than the design get a slightly smaller interface instead of cut-off buttons. */
export function zoomFor(width: number, height: number): number {
  return Math.min(1, width / MIN_WIDTH, height / MIN_HEIGHT);
}
