import type { LiveState } from '@parts/art-types';

export interface Adjustable {
  /** `Infinity` opens the connection. */
  set(ohms: number): void;
}
export interface Driver {
  /** Puts a voltage on the pin; null lets go of it. */
  set(volts: number | null, ohms?: number): void;
}
/** Average of something that changes quickly, such as the current of an LED on a PWM pin. */
export interface Meter {
  /** Average since the last call. */
  read(): number;
}
export interface I2cDevice {
  write(byte: number): void;
  read?(): number;
  /** The board starts talking to the device. */
  start?(): void;
  /** False while it has no power. */
  present?(): boolean;
}

/** What a part can do in the simulation. Pins are the ids from its `part.ts`. */
export interface PartContext {
  readonly props: Readonly<Record<string, string | number | boolean>>;
  resistor(a: string, b: string, ohms: number): Adjustable;
  /** A voltage between a pin and GND or another pin. */
  driver(pin: string): Driver;
  battery(plus: string, minus: string, volts: number, ohms: number): void;
  led(anode: string, cathode: string, drop: number, ohms: number): Meter;
  /** Voltage against GND, or between two pins. */
  volts(pin: string, against?: string): number;
  /** Average voltage between two pins. */
  voltMeter(pin: string, against: string): Meter;
  high(pin: string): boolean;
  /** Current can flow between this pin and the board. */
  connected(pin: string): boolean;
  /** Something is attached to this pin. */
  wired(pin: string): boolean;
  /** Runs whenever the pin turns HIGH or LOW. */
  onChange(pin: string, run: (high: boolean) => void): void;
  /** Runs after every change in the circuit. */
  onSettle(run: () => void): void;
  /** Microseconds of the simulated chip. */
  now(): number;
  after(microseconds: number, run: () => void): { cancel(): void };
  /** Value of a control such as a slider. */
  control(id: string): number;
  onControl(run: (id: string, value: number) => void): void;
  /** Runs when something reaches the part without a wire, such as letters from a phone. */
  onMessage(run: (bytes: Uint8Array) => void): void;
  /** Listens on the pins `sda` and `scl` of the part. */
  i2c(address: number, device: I2cDevice): void;
}

export interface PartBehavior {
  /** What the drawing shows; asked about 60 times a second. */
  state?(): LiveState;
}
export type SimulatePart = (part: PartContext) => PartBehavior | void;
