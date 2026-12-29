/** Small pictures of 5 × 8 dots, saved as eight numbers with the left dot as the highest bit. */
export const DOT_COLUMNS = 5;
export const DOT_ROWS = 8;

export const PICTURES = [
  '0,10,31,31,14,4,0,0', // heart
  '0,10,10,0,17,14,0,0', // smile
  '0,10,10,0,14,17,0,0', // sad
  '4,14,14,14,31,0,4,0', // bell
  '4,4,10,17,17,17,14,0', // drop
  '4,14,21,4,4,4,4,0', // arrow
  '2,3,2,2,14,30,12,0', // note
  '14,17,17,31,27,27,31,0', // lock
];

export function readDots(value: string): number[] {
  const rows = value.split(',').map(Number);
  return Array.from({ length: DOT_ROWS }, (_, row) => {
    const bits = rows[row] ?? 0;
    return Number.isInteger(bits) && bits >= 0 && bits < 32 ? bits : 0;
  });
}
export const isDot = (rows: readonly number[], row: number, column: number): boolean =>
  ((rows[row]! >> (DOT_COLUMNS - 1 - column)) & 1) === 1;
