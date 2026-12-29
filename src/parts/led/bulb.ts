import { Color } from 'three';
import type { Kit } from '../common/kit';
import { LEAD_Y } from '../common/module-model';

/** The round body of an LED around `x`; the result gives it light. */
export function bulb(
  kit: Kit,
  {
    x,
    foot,
    radius,
    height,
    color,
    opacity,
  }: Record<'x' | 'foot' | 'radius' | 'height' | 'opacity', number> & { color: string },
): (light: string | null, level?: number) => void {
  const profile: [number, number][] = [
    [0, 0],
    [radius + 4, 0],
    [radius + 4, 8],
    [radius, 9],
    [radius, height - radius],
  ];
  for (let step = 1; step <= 10; step++) {
    const angle = (step * Math.PI) / 20;
    profile.push([radius * Math.cos(angle), height - radius + radius * Math.sin(angle)]);
  }
  const glass = kit.clear(color, opacity);
  glass.emissiveIntensity = 0;
  kit.turned(profile, x, LEAD_Y, foot, glass).castShadow = true;
  const off = new Color(color);
  // The two metal plates inside.
  kit.box(x - 10, foot - 30, 9, 24, LEAD_Y - 2, 4, kit.metal, { r: 0.5 });
  kit.box(x + 3, foot - 34, 7, 28, LEAD_Y - 2, 4, kit.metal, { r: 0.5 });
  const near = kit.glow(x, LEAD_Y, foot - height * 0.62, 110);
  const wide = kit.glow(x, LEAD_Y, foot - height * 0.62, 230);
  return (light, level = 1) => {
    const strength = light === null ? 0 : Math.min(1, level);
    const extra = Math.max(0, level - 1);
    glass.color.copy(off);
    if (light !== null) {
      glass.color.lerp(new Color(light), strength);
      glass.emissive.set(light);
    }
    glass.emissiveIntensity = strength * (0.8 + extra);
    glass.opacity = opacity + (0.96 - opacity) * strength;
    near(light, strength * 0.85);
    wide(light, strength * (0.45 + extra));
  };
}
