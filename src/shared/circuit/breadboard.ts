/** Geometry and wiring of the 400-hole breadboard. 20 units are one hole step (2.54 mm). */
export const HOLE = 20;

export type HoleRow = 'j' | 'i' | 'h' | 'g' | 'f' | 'e' | 'd' | 'c' | 'b' | 'a';
export type Rail = 'top+' | 'top-' | 'bottom+' | 'bottom-';

export interface Hole {
  /** For example `a10` or `top+3`. */
  id: string;
  x: number;
  y: number;
  /** Holes with the same strip are connected inside the board. */
  strip: string;
}

const ROW_Y: Record<HoleRow, number> = {
  j: 92,
  i: 112,
  h: 132,
  g: 152,
  f: 172,
  e: 232,
  d: 252,
  c: 272,
  b: 292,
  a: 312,
};
const RAIL_Y: Record<Rail, number> = { 'top+': 26, 'top-': 46, 'bottom+': 368, 'bottom-': 388 };

export const COLUMNS = 30;
export const columnX = (column: number) => 15 + HOLE * column;

function buildHoles(): Hole[] {
  const holes: Hole[] = [];
  for (const [rail, y] of Object.entries(RAIL_Y)) {
    let number = 0;
    for (let column = 1; column < COLUMNS; column++) {
      // The rails have a gap after every five holes.
      if (column % 6 === 0) continue;
      number++;
      holes.push({ id: `${rail}${number}`, x: columnX(column), y, strip: rail });
    }
  }
  for (const [row, y] of Object.entries(ROW_Y)) {
    const half = 'jihgf'.includes(row) ? 'upper' : 'lower';
    for (let column = 1; column <= COLUMNS; column++) {
      holes.push({ id: `${row}${column}`, x: columnX(column), y, strip: `${half}${column}` });
    }
  }
  return holes;
}

export const HOLES: readonly Hole[] = buildHoles();
export const HOLES_BY_ID: ReadonlyMap<string, Hole> = new Map(HOLES.map((hole) => [hole.id, hole]));
export const ROWS = ROW_Y;
export const BREADBOARD_SIZE = { width: 650, height: 414 };
