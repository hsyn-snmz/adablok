import type { SimulatePart } from '@simulation/part-sim';
import { digitalOut } from '../common/digital-out';
import { follow } from '../common/power';

/** Louder than this switches the digital output. */
const LIMIT = 50;
const CLAP = 95;
const STEP = 500;

export const simulate: SimulatePart = (part) => {
  let level = 0;
  let clapping = false;
  let wave = 0;
  const loudness = () => (clapping ? CLAP : level);
  const digital = digitalOut(part, 'do', () => loudness() > LIMIT);
  const analog = part.driver('ao');
  // The microphone swings around the middle; the louder, the farther.
  const swing = () => {
    wave += 1.9;
    analog.set(digital.on() ? 2.5 + (loudness() / 100) * 2.4 * Math.sin(wave) : null, 1000);
    part.after(STEP, swing);
  };
  part.after(STEP, swing);
  follow(
    part,
    (id, value) => {
      if (id === 'clap') clapping = value > 0;
      else level = value;
      digital.update();
    },
    'level',
  );
  return { state: () => ({ on: digital.on(), level: loudness(), loud: loudness() > LIMIT }) };
};
