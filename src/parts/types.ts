export type PartGroup = 'board' | 'basic' | 'display' | 'sound' | 'analog' | 'sensor' | 'motion';
export type PinKind = 'power' | 'ground' | 'signal' | 'passive';

export interface PinDef {
  id: string;
  x: number;
  y: number;
  kind: PinKind;
  /** Key of the name in the language files; the id is used when it is missing. */
  name?: string;
  /** Where a wire leaves this pin. Without it the wire takes the shorter side. */
  exit?: 'up' | 'down' | 'left' | 'right';
  /** The part also works without it. */
  optional?: boolean;
}

export interface SettingOption {
  value: string | number;
  /** Shown as a coloured dot. */
  swatch?: string;
  /** Text that is the same in every language, for example `330 Ω`. */
  text?: string;
}
export interface SettingDef {
  id: string;
  options: SettingOption[];
  default: string | number;
}

/** What the user can change on the part while the simulation runs. */
export interface ControlDef {
  id: string;
  kind: 'slider' | 'toggle' | 'press' | 'choice';
  default: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  /** For `choice`: things to pick by their colour. */
  options?: { value: number; swatch: string }[];
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ChipName = 'atmega328p' | 'atmega2560';

/** What a board can do, as far as it differs from board to board. Pins are given by their names. */
export interface Controller {
  /** Boards with the same chip run the same compiled program. */
  chip: ChipName;
  /** Number of pins that can measure: A0, A1 and so on. */
  analogPins: number;
  /** Analog pins that cannot be switched or read as HIGH and LOW. */
  onlyMeasures?: string[];
  /** Bytes for the program. */
  flash: number;
  pwm: string[];
  /** Pins for `attachInterrupt`. */
  interrupts: string[];
  i2c: { sda: string; scl: string };
  /** PWM pins that stop working while `tone` or a servo uses their timer. */
  toneTimer: string[];
  servoTimer: string[];
  /** Serial ports beside the one of the USB cable, with the names of their C++ objects. */
  serials?: { name: string; rx: string; tx: string }[];
  /** Pins where a second serial port can receive, and those for the remote control receiver. Without them: every pin. */
  listens?: string[];
  remote?: string[];
}

/** Everything the circuit needs to know about a part except its drawing. */
export interface PartDef {
  id: string;
  group: PartGroup;
  /** Position inside its group. */
  order: number;
  pins: PinDef[];
  /** Outline of the drawing around the origin. */
  box: Box;
  /** True when its legs fit into breadboard holes. */
  plugs: boolean;
  /** Only for boards that run a program. */
  controller?: Controller;
  /** Pins that are always connected inside the part. */
  joined?: string[][];
  /** Pairs of pins that a button or switch can join. */
  contacts?: [string, string][];
  /** What a program does with its signal pin. */
  uses?: ('write' | 'pwm' | 'read' | 'analog' | 'sound')[];
  settings?: SettingDef[];
  /** Pins that it does not have with these settings. */
  lacks?: (props: Readonly<Record<string, string | number | boolean>>) => string[];
  controls?: ControlDef[];
  /** A control of its own in the simulation instead of sliders and switches. */
  panel?: 'stick' | 'remote' | 'phone' | 'keypad';
  /** Preferred colour of the wire between this part and the board. */
  wireColor?: string;
}
