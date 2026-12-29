import type { SimulatePart } from '@simulation/part-sim';

const FULL_VOLTS = 9;
/** Below this the motor only hums. */
const LEAST_VOLTS = 0.9;
/** Seconds to reach most of a new speed. */
const INERTIA = 0.15;

/** A motor between the legs `a` and `b`. Drawn slower than in reality, so the eye can follow the direction. */
export const turning =
  (degreesPerSecond: number): SimulatePart =>
  (part) => {
    part.resistor('a', 'b', 30);
    const volts = part.voltMeter('a', 'b');
    let speed = 0;
    let angle = 0;
    let last = part.now();
    return {
      state: () => {
        const seconds = (part.now() - last) / 1e6;
        last = part.now();
        const now = volts.read();
        const wanted = Math.abs(now) < LEAST_VOLTS ? 0 : Math.max(-1.2, Math.min(1.2, now / FULL_VOLTS));
        speed += (wanted - speed) * Math.min(1, seconds / INERTIA);
        if (Math.abs(speed) < 0.01) speed = 0;
        angle = (angle + speed * seconds * degreesPerSecond + 360) % 360;
        return { speed: Math.round(speed * 100), angle: Math.round(angle) };
      },
    };
  };
