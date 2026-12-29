import {
  adcConfig,
  ADCMuxInputType,
  ADCReference,
  eepromConfig,
  portAConfig,
  portBConfig,
  portCConfig,
  portDConfig,
  portEConfig,
  portFConfig,
  portGConfig,
  portHConfig,
  portJConfig,
  portKConfig,
  portLConfig,
  spiConfig,
  timer0Config,
  timer1Config,
  timer2Config,
  twiConfig,
  usart0Config,
  type ADCConfig,
  type AVRPortConfig,
  type AVRTimerConfig,
} from 'avr8js';

/** What the simulation has to know about the chip of a board. */
export interface Chip {
  /** Bytes of program memory. */
  flash: number;
  /** Bytes from the end of the first 256 registers to the end of the memory for variables. */
  memory: number;
  eeprom: number;
  ports: readonly AVRPortConfig[];
  timers: readonly AVRTimerConfig[];
  adc: ADCConfig;
  /** The first one talks to the computer; the others are the `serials` of the board, in the same order. */
  usarts: readonly (typeof usart0Config)[];
  twi: typeof twiConfig;
  spi: typeof spiConfig;
  eepromRegisters: typeof eepromConfig;
  /** Port and bit of every pin that can be switched, by the name on the board. */
  pins: ReadonlyMap<string, readonly [port: AVRPortConfig, bit: number]>;
}

type Place = readonly [port: AVRPortConfig, bit: number];
/** Pins that follow each other, `count` of them, with bits that go up or down. */
const row = (port: AVRPortConfig, first: number, count: number, step: 1 | -1 = 1): Place[] =>
  Array.from({ length: count }, (_, index) => [port, first + index * step]);
const named = (digital: readonly Place[], analog: readonly Place[]) =>
  new Map<string, Place>([
    ...digital.map((place, pin) => [String(pin), place] as const),
    ...analog.map((place, pin) => [`A${pin}`, place] as const),
  ]);

const ATMEGA328P: Chip = {
  flash: 0x8000,
  // More than the 2 KB of the chip; the compiler already stops programs with too many variables.
  memory: 0x2000,
  eeprom: 1024,
  ports: [portBConfig, portCConfig, portDConfig],
  timers: [timer0Config, timer1Config, timer2Config],
  adc: adcConfig,
  usarts: [usart0Config],
  twi: twiConfig,
  spi: spiConfig,
  eepromRegisters: eepromConfig,
  pins: named([...row(portDConfig, 0, 8), ...row(portBConfig, 0, 6)], row(portCConfig, 0, 6)),
};

// --- ATmega2560 ------------------------------------------------------------------------------------------
// Addresses from `iomxx0_1.h` of the compiler, pins from `variants/mega/pins_arduino.h`.

/** avr8js counts in words, and every entry of the interrupt table has two. */
const vector = (number: number) => 2 * number;
/** The eight pins with an interrupt of their own. */
const external = (index: number) => ({
  EICR: index < 4 ? 0x69 : 0x6a,
  EIMSK: 0x3d,
  EIFR: 0x3c,
  index,
  iscOffset: 2 * (index % 4),
  interrupt: vector(1 + index),
});
const pinChange = (group: 0 | 2) => ({
  PCIE: group,
  PCICR: 0x68,
  PCIFR: 0x3b,
  PCMSK: 0x6b + group,
  pinChangeInterrupt: vector(9 + group),
  mask: 0xff,
  offset: 0,
});

const B: AVRPortConfig = { ...portBConfig, pinChange: pinChange(0) };
const C: AVRPortConfig = { PIN: portCConfig.PIN, DDR: portCConfig.DDR, PORT: portCConfig.PORT, externalInterrupts: [] };
const D: AVRPortConfig = {
  PIN: portDConfig.PIN,
  DDR: portDConfig.DDR,
  PORT: portDConfig.PORT,
  externalInterrupts: [0, 1, 2, 3].map(external),
};
const E: AVRPortConfig = {
  ...portEConfig,
  externalInterrupts: [null, null, null, null, ...[4, 5, 6, 7].map(external)],
};
const K: AVRPortConfig = { ...portKConfig, pinChange: pinChange(2) };
const [A, F, G, H, J, L] = [portAConfig, portFConfig, portGConfig, portHConfig, portJConfig, portLConfig];

const out = (a: Place, b: Place, c?: Place) => ({
  compPortA: a[0].PORT,
  compPinA: a[1],
  compPortB: b[0].PORT,
  compPinB: b[1],
  compPortC: c?.[0].PORT ?? 0,
  compPinC: c?.[1] ?? 0,
});
/** Timers 1, 3, 4 and 5 are the same, with three outputs each. */
const wide = (base: number, flags: number, enable: number, first: number, clock: Place, pins: object) => ({
  ...timer1Config,
  TCCRA: base,
  TCCRB: base + 1,
  TCCRC: base + 2,
  TCNT: base + 4,
  ICR: base + 6,
  OCRA: base + 8,
  OCRB: base + 10,
  OCRC: base + 12,
  TIFR: flags,
  TIMSK: enable,
  OCFC: 8,
  OCIEC: 8,
  captureInterrupt: vector(first),
  compAInterrupt: vector(first + 1),
  compBInterrupt: vector(first + 2),
  compCInterrupt: vector(first + 3),
  ovfInterrupt: vector(first + 4),
  externalClockPort: clock[0].PORT,
  externalClockPin: clock[1],
  ...pins,
});

const serial = (base: number, first: number): typeof usart0Config => ({
  rxCompleteInterrupt: vector(first),
  dataRegisterEmptyInterrupt: vector(first + 1),
  txCompleteInterrupt: vector(first + 2),
  UCSRA: base,
  UCSRB: base + 1,
  UCSRC: base + 2,
  UBRRL: base + 4,
  UBRRH: base + 5,
  UDR: base + 6,
});

const ATMEGA2560: Chip = {
  flash: 0x40000,
  // 8 KB behind the 256 further registers of this chip.
  memory: 0x100 + 0x2000,
  eeprom: 4096,
  ports: [A, B, C, D, E, F, G, H, J, K, L],
  timers: [
    {
      ...timer0Config,
      compAInterrupt: vector(21),
      compBInterrupt: vector(22),
      ovfInterrupt: vector(23),
      externalClockPort: D.PORT,
      externalClockPin: 7,
      ...out([B, 7], [G, 5]),
    },
    wide(0x80, 0x36, 0x6f, 16, [D, 6], out([B, 5], [B, 6], [B, 7])),
    {
      ...timer2Config,
      compAInterrupt: vector(13),
      compBInterrupt: vector(14),
      ovfInterrupt: vector(15),
      ...out([B, 4], [H, 6]),
    },
    wide(0x90, 0x38, 0x71, 31, [E, 6], out([E, 3], [E, 4], [E, 5])),
    wide(0xa0, 0x39, 0x72, 41, [H, 7], out([H, 3], [H, 4], [H, 5])),
    wide(0x120, 0x3a, 0x73, 46, [L, 2], out([L, 3], [L, 4], [L, 5])),
  ],
  adc: {
    ...adcConfig,
    adcInterrupt: vector(29),
    numChannels: 16,
    muxInputMask: 0x3f,
    muxChannels: {
      ...Object.fromEntries(
        Array.from({ length: 16 }, (_, channel) => [
          channel < 8 ? channel : 0x18 + channel,
          { type: ADCMuxInputType.SingleEnded, channel },
        ]),
      ),
      0x1e: { type: ADCMuxInputType.Constant, voltage: 1.1 },
      0x1f: { type: ADCMuxInputType.Constant, voltage: 0 },
    },
    adcReferences: [ADCReference.AREF, ADCReference.AVCC, ADCReference.Internal1V1, ADCReference.Internal2V56],
  },
  usarts: [serial(0xc0, 25), serial(0xc8, 36), serial(0xd0, 51), serial(0x130, 54)],
  twi: { ...twiConfig, twiInterrupt: vector(39) },
  spi: { ...spiConfig, spiInterrupt: vector(24) },
  eepromRegisters: { ...eepromConfig, eepromReadyInterrupt: vector(30) },
  pins: named(
    [
      ...row(E, 0, 2),
      ...row(E, 4, 2),
      [G, 5],
      [E, 3],
      ...row(H, 3, 4),
      ...row(B, 4, 4),
      ...row(J, 1, 2, -1),
      ...row(H, 1, 2, -1),
      ...row(D, 3, 4, -1),
      ...row(A, 0, 8),
      ...row(C, 7, 8, -1),
      [D, 7],
      ...row(G, 2, 3, -1),
      ...row(L, 7, 8, -1),
      ...row(B, 3, 4, -1),
    ],
    [...row(F, 0, 8), ...row(K, 0, 8)],
  ),
};

export const CHIPS = { atmega328p: ATMEGA328P, atmega2560: ATMEGA2560 };
