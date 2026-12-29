/** Circuit units for a centimetre, and the farthest place the ball goes to. */
export const UNIT = 8;
export const FAR = 60;
/** The colours of the three lamps, at the distances of the program. */
export const toneOf = (distance: number): string =>
  distance <= 10 ? '#ff6b5c' : distance <= 20 ? '#ffd24a' : distance <= 30 ? '#5fe39a' : '#8fb6ff';
