import { choices, num, pinFor } from '@blocks/definitions/args';
import { objectName } from '@blocks/definitions/readings';
import { P, type StatementWriter } from '@blocks/generator/writer';
import type { ArgDef, BlockDef } from '@blocks/types';
import { COLORS } from '../common/colors';

const PIN = pinFor('output', 'led-ring.di');
const COLOR = choices('color', ...Object.keys(COLORS));

function ringOf(g: StatementWriter): string {
  const pin = g.pin('PIN', 'other');
  const name = objectName('ring', pin);
  if (pin !== '?') {
    g.program.include('Adafruit_NeoPixel.h');
    g.program.need({
      key: `object ${name}`,
      text: `Adafruit_NeoPixel ${name}(8, ${pin}, NEO_GRB + NEO_KHZ800);`,
      place: 'object',
    });
    g.program.need({ key: `begin ${name}`, text: `${name}.begin();`, place: 'setup' });
    // Full strength dazzles and takes more current than the board can give.
    g.program.need({ key: `brightness ${name}`, text: `${name}.setBrightness(50);`, place: 'setup' });
  }
  return name;
}

/** The lights change when the colours are sent, so every block sends them. */
const ring = (
  id: string,
  args: Record<string, ArgDef>,
  code: (g: StatementWriter, name: string) => string,
): BlockDef => ({
  id,
  group: 'parts',
  shape: 'command',
  args: { PIN, ...args },
  code: (g) => {
    const name = ringOf(g);
    g.line(`${name}.${code(g, name)};`);
    g.line(`${name}.show();`);
  },
});

export const blocks: BlockDef[] = [
  ring('ring_pixel', { NUMBER: num(0), COLOR }, (g, name) => {
    return `setPixelColor(${g.value('NUMBER')}, ${name}.Color(${COLORS[g.field('COLOR')]!}))`;
  }),
  ring('ring_mix', { NUMBER: num(0), RED: num(255), GREEN: num(0), BLUE: num(80) }, (g, name) => {
    const color = ['RED', 'GREEN', 'BLUE'].map((part) => g.value(part)).join(', ');
    return `setPixelColor(${g.value('NUMBER')}, ${name}.Color(${color}))`;
  }),
  ring('ring_fill', { COLOR }, (g, name) => `fill(${name}.Color(${COLORS[g.field('COLOR')]!}))`),
  ring('ring_rainbow', { START: num(0) }, (g) => `rainbow(${g.value('START', P.multiply)} * 256L)`),
  ring('ring_brightness', { VALUE: num(50) }, (g) => `setBrightness(${g.value('VALUE')})`),
  ring('ring_clear', {}, () => 'clear()'),
];
