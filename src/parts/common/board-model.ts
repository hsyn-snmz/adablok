import type { Kit } from './kit';

/** Height of the upper side of the board, and of the upper side of the sockets for the wires. */
export const PCB = 26;
export const ROWS = 93;

/** Makes boxes that stand on the board. */
export const boardBox =
  (kit: Kit) =>
  (x: number, z: number, w: number, d: number, h: number, paint: Kit['black'] = kit.black, r = 2, y = PCB) =>
    kit.box(x, z, w, d, y, h, paint, { r });

/** Sockets for wires, 20 apart. */
export function pinRow(kit: Kit, x: number, z: number, count: number, rows = 1): void {
  boardBox(kit)(x, z, 20 * count, 20 * rows, ROWS - PCB, kit.black, 1.5);
  kit.print(x, z, 20 * count, 20 * rows, ROWS, (pen) => {
    for (let row = 0; row < rows; row++)
      for (let i = 0; i < count; i++) {
        pen.fillStyle = '#4b525d';
        pen.fillRect(x + 20 * i + 4, z + 20 * row + 4, 12, 12);
        pen.fillStyle = '#050607';
        pen.fillRect(x + 20 * i + 5, z + 20 * row + 5, 10, 10);
      }
  });
}

/** The left side, which the Uno and the Mega have in common. */
export function boardLeft(kit: Kit): void {
  const { metal, black } = kit;
  const on = boardBox(kit);
  // USB socket, power socket and reset button.
  on(-50, 74, 126, 96, 86, metal, 3);
  on(-50.6, 86, 6, 72, 62, kit.paint('#2b3038', 0.8), 1, PCB + 12);
  on(-51.4, 98, 6, 48, 18, kit.paint('#f3f4f6', 0.6), 1, PCB + 34);
  on(-15, 318, 112, 74, 84, black, 5);
  kit.rod([-16.5, PCB + 44, 355], [-12, PCB + 44, 355], 26, kit.paint('#08090b', 0.9));
  kit.rod([-18, PCB + 44, 355], [-10, PCB + 44, 355], 6, metal);
  on(23, 6, 50, 46, 26, metal, 4);
  kit.cyl(48, 29, 13, PCB + 26, 10, kit.paint('#c93a32', 0.45));
  // Capacitors, regulator, crystal and the chip of the USB socket.
  for (const x of [134, 176]) {
    on(x - 20, 336, 40, 40, 6, black, 5);
    kit.cyl(x, 356, 18, PCB + 6, 38, metal);
    kit.box(x + 4, 344, 12, 24, PCB + 43.6, 1, black, { r: 5 });
  }
  on(30, 250, 62, 14, 5, metal);
  on(26, 260, 70, 38, 16, black, 3);
  for (const x of [34, 57, 80]) on(x, 296, 9, 14, 4, metal, 1);
  on(109, 234, 28, 60, 22, metal, 13);
  for (let i = 0; i < 6; i++) on(104 + 9 * i, 156, 5, 62, 3, metal, 0.5);
  on(98, 163, 60, 48, 12, black, 3);
}
