import type { SimulatePart } from '@simulation/part-sim';

const OHMS = 10_000;

export const simulate: SimulatePart = (part) => {
  const axis = (pin: string) => {
    const lower = part.resistor('gnd', pin, OHMS / 2);
    const upper = part.resistor(pin, 'vcc', OHMS / 2);
    return (value: number) => {
      lower.set(Math.max(1, (OHMS * value) / 100));
      upper.set(Math.max(1, OHMS * (1 - value / 100)));
    };
  };
  const axes = { x: axis('vrx'), y: axis('vry') };
  const contact = part.resistor('sw', 'gnd', Infinity);
  // The stick always starts in the middle.
  const place = { x: 50, y: 50, pressed: false };
  part.onControl((id, value) => {
    if (id === 'x' || id === 'y') {
      place[id] = value;
      axes[id](value);
    } else {
      place.pressed = value > 0;
      contact.set(place.pressed ? 0.05 : Infinity);
    }
  });
  return { state: () => ({ ...place }) };
};
