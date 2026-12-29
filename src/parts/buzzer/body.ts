import { write, type Kit, type PartModel } from '../common/kit';

const TOP = 74;
export function buzzerBody(kit: Kit, sticker: boolean): PartModel {
  for (const x of [0, 60]) kit.rod([x, -8, 0], [x, 6, 0], 2.4, kit.metal);
  kit.cyl(30, 0, 47, 4, TOP - 6, kit.paint('#23272f', 0.42));
  kit.cyl(30, 0, 44, TOP - 2, 2, kit.paint('#2d323c', 0.42), 42);
  kit.print(-17, -47, 94, 94, TOP, (pen) => {
    const disc = (radius: number, color: string) => {
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(30, 0, radius, 0, 7);
      pen.fill();
    };
    if (sticker) disc(29, '#f1f3f6');
    else {
      pen.strokeStyle = '#14171c';
      pen.lineWidth = 1.6;
      for (const radius of [18, 28]) {
        pen.beginPath();
        pen.arc(30, 0, radius, 0, 7);
        pen.stroke();
      }
    }
    disc(9, '#050607');
    write(pen, '+', 54, sticker ? 6 : 7, 20, sticker ? '#22262d' : '#f4f6f8', 700);
  });
  const waves = kit.waves(30, 0, TOP + 14, [26, 40, 54], '#bf2f72');
  return { end: { kind: 'leg', y: 0 }, update: (state) => waves(Boolean(state['playing'])) };
}
