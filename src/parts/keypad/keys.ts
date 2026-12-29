import type { Box } from '../types';

type Props = Readonly<Record<string, string | number | boolean>>;

export const ROW_PINS = ['r1', 'r2', 'r3', 'r4'] as const;
const COLUMN_PINS = ['c1', 'c2', 'c3', 'c4'] as const;
const LABELS = ['123A', '456B', '789C', '*0#D'];
/** Every key that a keypad can have. */
export const KEY_LABELS = [...LABELS.join('')];

/** The small keypad has no fourth column. */
export const isSmall = (props: Props): boolean => props['size'] === '3x4';
export const columnsOf = (props: Props): readonly string[] => (isSmall(props) ? COLUMN_PINS.slice(0, 3) : COLUMN_PINS);
/** The signs on the keys, row by row. */
export const labelsOf = (props: Props): string[][] => LABELS.map((row) => [...row].slice(0, columnsOf(props).length));

const KEY = 84;
const STEP = 102;
const EDGE = 23;
const HEIGHT = 2 * EDGE + 3 * STEP + KEY;
export const BOTTOM = -96;
/** The middle of the large plug; the body stands above it. */
const MIDDLE = 70;

export interface KeyPlace {
  label: string;
  row: number;
  column: number;
  box: Box;
}
/** The body of the keypad and its keys, used by the drawing, the model and the simulation. */
export function shapeOf(props: Props): { body: Box; keys: KeyPlace[] } {
  const columns = columnsOf(props).length;
  const width = 2 * EDGE + (columns - 1) * STEP + KEY;
  const body = { x: MIDDLE - width / 2, y: BOTTOM - HEIGHT, width, height: HEIGHT };
  const keys = labelsOf(props).flatMap((labels, row) =>
    labels.map((label, column) => ({
      label,
      row,
      column,
      box: { x: body.x + EDGE + column * STEP, y: body.y + EDGE + row * STEP, width: KEY, height: KEY },
    })),
  );
  return { body, keys };
}
/** Letters and signs have another colour than the numbers. */
export const isDigit = (label: string): boolean => label >= '0' && label <= '9';
