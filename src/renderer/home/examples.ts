import { hasWaitingPart } from '@parts/waiting';
import type { TFunction } from 'i18next';
import type { Project } from '@shared/project-schema';

export type Example = Pick<Project, 'parts' | 'wires' | 'blocks'>;
const files = import.meta.glob<Example>('@examples/*.json', { eager: true, import: 'default' });

/** Every group goes from easy to difficult. */
export const EXAMPLE_GROUPS = {
  /** One part each, and the shortest program that shows what it does. */
  first: [
    'led',
    'button',
    'beep',
    'siren',
    'twoColors',
    'ringColors',
    'greeting',
    'showNumber',
    'knobValue',
    'stickValue',
    'keyName',
    'lightValue',
    'warmth',
    'lm35Value',
    'roomWarmth',
    'howFar',
    'obstacleValue',
    'tiltValue',
    'soundLamp',
    'redValue',
    'soilValue',
    'rainValue',
    'waterValue',
    'phoneRead',
    'phoneWrite',
    'servoTurn',
    'motorTurn',
    'wheelTurn',
    'pumpTurn',
  ],
  light: [
    'police',
    'chaser',
    'switch',
    'alarm',
    'melody',
    'piano',
    'keypadPiano',
    'brightness',
    'ledBar',
    'colors',
    'randomColor',
    'rainbow',
    'threeKnobs',
    'crossing',
  ],
  numbers: [
    'hello',
    'ticker',
    'ledCounter',
    'countup',
    'countdown',
    'ringCountdown',
    'spin',
    'counter',
    'dice',
    'scoreboard',
    'stopwatch',
    'reflex',
    'knobPercent',
    'calculator',
  ],
  sensor: [
    'night',
    'heat',
    'plant',
    'percent',
    'motionLamp',
    'treasure',
    'clap',
    'flood',
    'parking',
    'parkingLights',
    'meter',
    'thermometer',
    'lm35',
    'line',
    'passing',
    'remote',
    'phoneLed',
    'colorLamp',
    'colorRing',
  ],
  motion: [
    'joystick',
    'barrier',
    'codeLock',
    'rainWindow',
    'bin',
    'fan',
    'turntable',
    'quarterTurn',
    'relay',
    'watering',
    'pot',
    'avoider',
    'follower',
    'phoneCar',
  ],
} as const satisfies Record<string, readonly string[]>;
export type ExampleGroup = keyof typeof EXAMPLE_GROUPS;
const ORDER: string[] = Object.values(EXAMPLE_GROUPS).flat();
export const EXAMPLES: readonly { id: string; project: Example }[] = Object.entries(files)
  .map(([path, project]) => ({ id: path.replace(/^.*\/|\.json$/g, ''), project }))
  .sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

/** The examples that the page of examples shows. */
export const SHOWN_EXAMPLES = EXAMPLES.filter(({ project }) => !hasWaitingPart(project));

/** The names in the blocks, such as `$count`, are written in the language of the user. */
export const translated = (example: Example, t: TFunction): Example =>
  JSON.parse(
    JSON.stringify(example).replace(/"\$(\w+)"/g, (_, word: string) => JSON.stringify(t(`examples.words.${word}`))),
  ) as Example;
