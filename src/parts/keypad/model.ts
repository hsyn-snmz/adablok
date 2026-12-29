import { write, type BuildModel } from '../common/kit';
import { BOTTOM, isDigit, isSmall, shapeOf } from './keys';

const THICK = 9;
const KEY = 3;

export const model: BuildModel = (kit, props) => {
  const { body, keys } = shapeOf(props);
  const count = isSmall(props) ? 7 : 8;
  const width = count * 20;
  kit.box(-10, BOTTOM - 10, width, -BOTTOM - 24, 3, 3, kit.paint('#c9cfda', 0.5), { r: 0.5, bevel: 0.4 });
  for (let pin = 0; pin < count; pin++)
    kit.box(pin * 20 - 2.5, BOTTOM - 10, 5, -BOTTOM - 24, 6, 0.6, kit.paint('#8d97a5', 0.5), { r: 0.4 });
  kit.box(-10, -40, width, 42, 1, 20, kit.black, { r: 1.5 });
  kit.box(body.x, body.y, body.width, body.height, 0, THICK, kit.paint('#1b2130', 0.6), { r: 16 });
  const [blue, red] = [kit.paint('#2b72d6', 0.5), kit.paint('#cf3a32', 0.5)];
  for (const { label, box } of keys)
    kit.box(box.x, box.y, box.width, box.height, THICK, KEY, isDigit(label) ? blue : red, { r: 12 });
  kit.print(body.x, body.y, body.width, body.height, THICK + KEY, (pen) => {
    for (const { label, box } of keys) {
      const star = label === '*';
      write(pen, label, box.x + box.width / 2, box.y + box.height / 2 + (star ? 27 : 16), star ? 60 : 46);
    }
  });
  // A pressed key gets a light cover.
  const covers = keys.map(({ label, box }) => {
    const cover = kit.moving(0, 0, 0, () => {
      kit.box(box.x, box.y, box.width, box.height, THICK + KEY + 0.8, 1, kit.clear('#ffffff', 0.45), { r: 12 });
    });
    cover.visible = false;
    return { label, cover };
  });
  return {
    end: { kind: 'cable', y: 11 },
    update: (state) => {
      const pressed = Array.isArray(state['pressed']) ? (state['pressed'] as string[]) : [];
      for (const { label, cover } of covers) cover.visible = pressed.includes(label);
    },
  };
};
