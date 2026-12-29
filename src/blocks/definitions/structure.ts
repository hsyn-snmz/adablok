import type { BlockDef } from '../types';
import { body } from './args';

const section = (id: string, icon: string): BlockDef => ({
  id,
  group: 'structure',
  icon,
  shape: 'section',
  args: { DO: body },
  menu: false,
  code: () => undefined,
});

/** Headers that come with the app. Others can be added with a C++ block. */
export const HEADERS = [
  'Wire.h',
  'SPI.h',
  'EEPROM.h',
  'SoftwareSerial.h',
  'Servo.h',
  'LiquidCrystal.h',
  'hd44780.h',
  'hd44780ioClass/hd44780_I2Cexp.h',
  'DHT.h',
  'TM1637Display.h',
  'TinyIRReceiver.hpp',
];

export const structureBlocks: BlockDef[] = [
  section('globals', 'top'),
  section('setup', 'flag'),
  section('loop', 'repeat'),
  {
    id: 'comment',
    group: 'structure',
    icon: 'pencil',
    shape: 'both',
    args: { TEXT: { kind: 'text', default: '' } },
    code: (g) => g.line(`// ${g.field('TEXT').replace(/\\+$/, '')}`.trimEnd()),
  },
  {
    id: 'include',
    group: 'structure',
    icon: 'box',
    shape: 'global',
    args: { LIB: { kind: 'option', options: HEADERS.map((value) => ({ value, label: value })) } },
    code: (g) => g.line(`#include <${g.field('LIB')}>`),
  },
  {
    id: 'define',
    group: 'structure',
    icon: 'pin',
    shape: 'global',
    args: { NAME: { kind: 'newName', default: 'LIMIT' }, VALUE: { kind: 'code', default: '5' } },
    code: (g) => g.line(`#define ${g.name('NAME')} ${g.field('VALUE')}`.trimEnd()),
  },
];
