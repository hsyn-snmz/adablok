/** Cards that can lie under the sensor: what we see, and how much red, green and blue light comes back from 0 to 1. */
export const CARDS: readonly { swatch: string; light: readonly [red: number, green: number, blue: number] }[] = [
  { swatch: '#3A414D', light: [0.02, 0.02, 0.02] },
  { swatch: '#E0322B', light: [0.62, 0.16, 0.14] },
  { swatch: '#F5C518', light: [0.72, 0.56, 0.18] },
  { swatch: '#22A654', light: [0.2, 0.5, 0.24] },
  { swatch: '#2B66E0', light: [0.14, 0.28, 0.6] },
  { swatch: '#FFFFFF', light: [0.8, 0.82, 0.78] },
];
