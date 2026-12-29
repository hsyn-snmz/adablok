import type { PartArt } from '../art-types';
import { BuzzerArt } from '../buzzer/art';

export const Art: PartArt = ({ state }) => <BuzzerArt sticker playing={Boolean(state['playing'])} />;
