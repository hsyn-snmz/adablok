import { choices } from '@blocks/definitions/args';
import { P, type StatementWriter } from '@blocks/generator/writer';
import type { BlockDef } from '@blocks/types';

function prepare({ program }: StatementWriter): void {
  program.include('Wire.h');
  program.include('Adafruit_TCS34725.h');
  program.need({
    key: 'object colorSensor',
    text: 'Adafruit_TCS34725 colorSensor(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_4X);',
    place: 'object',
  });
  program.need({ key: 'begin colorSensor', text: 'colorSensor.begin();', place: 'setup' });
}

const READ = `
int readColor(char part) {
  float red, green, blue;
  colorSensor.getRGB(&red, &green, &blue);
  if (part == 'r') return red;
  if (part == 'g') return green;
  return blue;
}`;
/** The three numbers add up to about 255, so only their proportion counts and not how bright the light is. */
const SEES = `
bool seesColor(char wanted) {
  float red, green, blue;
  colorSensor.getRGB(&red, &green, &blue);
  char color = '?';
  if (red > 1.7 * green && red > 1.7 * blue) color = 'r';
  else if (red > 1.5 * blue && green > 1.3 * blue) color = 'y';
  else if (green > 1.2 * red && green > 1.2 * blue) color = 'g';
  else if (blue > 1.2 * red && blue > 1.2 * green) color = 'b';
  return color == wanted;
}`;
const LETTERS: Record<string, string> = { red: 'r', yellow: 'y', green: 'g', blue: 'b' };

export const blocks: BlockDef[] = [
  {
    id: 'color_is',
    group: 'parts',
    shape: 'value',
    gives: 'Boolean',
    args: { COLOR: choices('color', 'red', 'yellow', 'green', 'blue') },
    code: (g) => {
      prepare(g);
      g.program.helper('seesColor', SEES);
      return [`seesColor('${LETTERS[g.field('COLOR')]!}')`, P.postfix];
    },
  },
  {
    id: 'color_read',
    group: 'parts',
    shape: 'value',
    gives: 'Number',
    args: { COLOR: choices('color', 'red', 'green', 'blue') },
    code: (g) => {
      prepare(g);
      g.program.helper('readColor', READ);
      return [`readColor('${LETTERS[g.field('COLOR')]!}')`, P.postfix];
    },
  },
];
