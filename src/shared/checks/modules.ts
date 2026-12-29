import { partDef, propsOf } from '@parts/registry';
import { byPin, controllerOf, isBoard, pinList, serialAt } from '../circuit/board';
import { boardNet, type Net } from '../circuit/netlist';
import { isOpen, reach, tiesOf } from '../circuit/paths';
import type { PartInstance } from '../project-schema';
import type { Check, CheckInput, Issue } from './types';

const ofType = ({ circuit }: CheckInput, ...types: string[]) =>
  circuit.parts.filter((part) => types.includes(part.type));
const hasPin = (part: PartInstance, pin: string) => partDef(part.type).pins.some((item) => item.id === pin);
const attached = (net: Net) => net.pins.length > 1;
/** The plus end of a battery or a 5V supply is on this net. */
const plusOf = ({ netlist }: CheckInput, net: Net, ...types: string[]) =>
  net.pins.some((end) => end.pin === 'plus' && types.includes(netlist.parts.get(end.part)!.type));

/** 5V and GND of a module: swapped, or not joined with the board. */
export const modulePower: Check = (input) =>
  input.circuit.parts.flatMap((part): Issue[] => {
    if (isBoard(part.type) || !hasPin(part, 'vcc') || !hasPin(part, 'gnd')) return [];
    const { netlist } = input;
    const [vcc, gnd] = ['vcc', 'gnd'].map((pin) => netlist.netOf(part.id, pin)) as [Net, Net];
    const values = { part: part.type };
    const [plus, minus] = [tiesOf(netlist, vcc), tiesOf(netlist, gnd)];
    if (plus.ground && minus.power) return [{ key: 'swappedPower', level: 'stop', values, circuit: [part.id] }];
    // An open leg has a message of its own.
    if (!attached(vcc) || !attached(gnd) || (plus.power && minus.ground)) return [];
    // A pin of the board, a battery or a 5V supply can feed it too.
    if (plus.pins.length > 0 || plusOf(input, vcc, 'battery', 'supply-5v')) return [];
    return [{ key: 'noSupply', level: 'warning', values, circuit: [part.id] }];
  });

export const batteries: Check = (input) =>
  ofType(input, 'battery', 'supply-5v').flatMap(({ id, type }): Issue[] => {
    const { netlist } = input;
    const [plus, minus] = [netlist.netOf(id, 'plus'), netlist.netOf(id, 'minus')];
    if (plus === minus) return [{ key: 'batteryShort', level: 'stop', values: { part: type }, circuit: [id] }];
    if (!tiesOf(netlist, plus).power) return [];
    // 9 volts break the board. A second source of 5 volts only works against the one from the USB cable.
    return type === 'battery'
      ? [{ key: 'batteryOnBoard', level: 'stop', circuit: [id] }]
      : [{ key: 'supplyOnBoard', level: 'warning', circuit: [id] }];
  });

/** Parts that take a lot of current and only bear 5 volts. */
export const onlyFiveVolts: Check = (input) =>
  ofType(input, 'stepper', 'led-ring', 'bluetooth').flatMap(({ id, type }): Issue[] =>
    plusOf(input, input.netlist.netOf(id, 'vcc'), 'battery')
      ? [{ key: 'onlyFiveVolts', level: 'stop', values: { part: type }, circuit: [id] }]
      : [],
  );

export const stepperOnBoard: Check = (input) =>
  ofType(input, 'stepper').flatMap(({ id, type }): Issue[] =>
    tiesOf(input.netlist, input.netlist.netOf(id, 'vcc')).power
      ? [{ key: 'stepperOnBoard', level: 'warning', values: { part: type }, circuit: [id] }]
      : [],
  );

const FASTEST = 15;
export const stepperSpeed: Check = ({ code }) =>
  (code?.lines ?? []).flatMap(({ text, block }): Issue[] => {
    const speed = /^\s*stepper\.setSpeed\((\d+)\);/.exec(text)?.[1];
    return block && Number(speed) > FASTEST ? [{ key: 'stepperSpeed', level: 'warning', block }] : [];
  });

/** The board and a part with its own supply only understand each other when their GND is the same. */
export const commonGround: Check = (input) =>
  input.circuit.parts.flatMap((part): Issue[] => {
    const { netlist } = input;
    const { id, type } = part;
    const fed = hasPin(part, 'vcc') && plusOf(input, netlist.netOf(id, 'vcc'), 'battery', 'supply-5v');
    if (type !== 'l298n' && !fed) return [];
    const driven = partDef(type).pins.some(
      ({ id: pin, kind }) => kind === 'signal' && tiesOf(netlist, netlist.netOf(id, pin)).pins.length > 0,
    );
    const net = netlist.netOf(id, 'gnd');
    if (!driven || !attached(net) || tiesOf(netlist, net).ground) return [];
    return [{ key: 'commonGround', level: 'warning', values: { part: type }, circuit: [id] }];
  });

/** LDR and NTC only change their resistance; the pin needs a second resistor to measure it. */
export const dividers: Check = (input) =>
  ofType(input, 'ldr', 'ntc').flatMap(({ id, type }): Issue[] => {
    const { netlist } = input;
    const values = { part: type };
    for (const [near, far] of [
      ['a', 'b'],
      ['b', 'a'],
    ] as const) {
      const net = netlist.netOf(id, near);
      const [pin] = tiesOf(netlist, net).pins;
      const other = netlist.netOf(id, far);
      if (!pin || net === other || !attached(other)) continue;
      const { ground, power } = reach(netlist, other, ['resistor'], id);
      if (!ground && !power) return [{ key: 'noVoltage', level: 'warning', values, circuit: [id] }];
      const pulled = net.pins.some((end) => {
        if (netlist.parts.get(end.part)?.type !== 'resistor') return false;
        const ties = tiesOf(netlist, netlist.netOf(end.part, end.pin === 'a' ? 'b' : 'a'));
        return ground ? ties.power : ties.ground;
      });
      if (!pulled) return [{ key: 'needsPull', level: 'warning', values: { ...values, pin }, circuit: [id] }];
    }
    return [];
  });

export const motorOnPin: Check = (input) =>
  ofType(input, 'motor', 'gear-motor', 'water-pump').flatMap(({ id, type }): Issue[] => {
    const { netlist } = input;
    const wired = partDef(type).pins.some((pin) => tiesOf(netlist, netlist.netOf(id, pin.id)).pins.length > 0);
    return wired ? [{ key: type === 'water-pump' ? 'pumpOnPin' : 'motorOnPin', level: 'stop', circuit: [id] }] : [];
  });

/** The driver loses about 2 volts and the board cannot feed a motor, so its supply has to be a battery. */
export const driverBattery: Check = (input) =>
  ofType(input, 'l298n').flatMap(({ id, type }): Issue[] => {
    const { netlist } = input;
    if (partDef(type).pins.every((pin) => isOpen(netlist, id, pin.id))) return [];
    const supply = reach(netlist, netlist.netOf(id, 'vs'), ['contact'], id);
    const fromBattery = supply.nets.some((net) =>
      net.pins.some((end) => end.pin === 'plus' && netlist.parts.get(end.part)?.type === 'battery'),
    );
    const fromBoard = supply.power || supply.pins.length > 0;
    if (fromBattery && !fromBoard) return [];
    // Without any supply nothing can break; from the board the motor would draw too much.
    return [{ key: 'driverBattery', level: fromBoard ? 'stop' : 'warning', values: { part: type }, circuit: [id] }];
  });

/** Servos that take their power from the 5V pin. */
export const ownSupply: Check = (input) => {
  const { netlist } = input;
  const servos = ofType(input, 'servo').filter(({ id }) => tiesOf(netlist, netlist.netOf(id, 'vcc')).power);
  if (servos.length < 2) return [];
  return [{ key: 'ownSupply', level: 'warning', circuit: servos.map((part) => part.id) }];
};

export const lcdPins: Check = (input) =>
  ofType(input, 'lcd', 'color-sensor').flatMap(({ id, type }): Issue[] => {
    const { netlist } = input;
    const { sda, scl } = controllerOf(netlist.board?.type).i2c;
    const wrong = (
      [
        ['sda', sda],
        ['scl', scl],
      ] as const
    ).some(([leg, pin]) => {
      const net = netlist.netOf(id, leg);
      return attached(net) && net !== boardNet(netlist, pin);
    });
    return wrong ? [{ key: 'lcdPins', level: 'warning', values: { part: type, sda, scl }, circuit: [id] }] : [];
  });

const PLAIN: Record<string, string> = {
  ş: 's',
  Ş: 'S',
  ğ: 'g',
  Ğ: 'G',
  ı: 'i',
  İ: 'I',
  ç: 'c',
  Ç: 'C',
  ö: 'o',
  Ö: 'O',
  ü: 'u',
  Ü: 'U',
  '’': "'",
  ß: 'ss',
  œ: 'oe',
  Œ: 'OE',
  æ: 'ae',
  Æ: 'AE',
  '“': '"',
  '„': '"',
  '«': '"',
  '»': '"',
  '\u00a0': ' ',
  '\u202f': ' ',
  '”': '"',
  '°': ' ',
};

/** Letters outside the basic set take two bytes and turn into wrong signs on the display. */
export const lcdLetters: Check = ({ code }) =>
  (code?.lines ?? []).flatMap(({ text, block }): Issue[] => {
    const shown = /^\s*lcd\.print\((?:String\()?"(.*)"/.exec(text)?.[1];
    // eslint-disable-next-line no-control-regex
    if (!shown || !block || !/[^\x00-\x7f]/.test(shown)) return [];
    const plain = [...shown]
      .map((letter) => PLAIN[letter] ?? letter.normalize('NFD').replace(/\p{M}/gu, ''))
      .join('')
      // eslint-disable-next-line no-control-regex
      .replace(/[^\x00-\x7f]/g, '');
    return [{ key: 'lcdLetters', level: 'warning', block, values: { text: plain } }];
  });

/** The Servo library takes a timer that also drives PWM. */
export const servoAndPwm: Check = ({ code, netlist }) => {
  if (!code?.headers.includes('Servo.h')) return [];
  const { servoTimer } = controllerOf(netlist.board?.type);
  return code.pins.flatMap(({ pin, actions }): Issue[] =>
    servoTimer.includes(pin) && actions.pwm
      ? [{ key: 'servoAndPwm', level: 'warning', values: { pins: pinList(servoTimer) }, block: actions.pwm[0]! }]
      : [],
  );
};

/** The ring turns interrupts off while it gets its colours, which moves the pulses of a servo. */
export const ringAndServo: Check = ({ circuit, code }) =>
  code?.headers.includes('Servo.h') && code.headers.includes('Adafruit_NeoPixel.h')
    ? [
        {
          key: 'ringAndServo',
          level: 'warning',
          circuit: circuit.parts.filter(({ type }) => type === 'led-ring').map(({ id }) => id),
        },
      ]
    : [];

/** RXD of the module is made for 3.3 V: 1 kΩ to the board and 2 kΩ to GND bring the 5 V down. */
export const bluetoothLevel: Check = (input) =>
  ofType(input, 'bluetooth').flatMap(({ id }): Issue[] => {
    const { netlist } = input;
    const net = netlist.netOf(id, 'rxd');
    const issue = (key: string): Issue[] => [{ key, level: 'warning', circuit: [id] }];
    if (tiesOf(netlist, net).pins.length > 0) return issue('bluetoothLevel');
    let [toPin, toGround] = [0, 0];
    for (const end of net.pins) {
      const part = netlist.parts.get(end.part)!;
      if (part.type !== 'resistor') continue;
      const other = netlist.netOf(end.part, end.pin === 'a' ? 'b' : 'a');
      const ties = reach(netlist, other, ['resistor'], end.part);
      const conducts = 1 / Number(propsOf(part)['ohms']);
      if (ties.ground) toGround += conducts;
      else if (ties.pins.length > 0) toPin += conducts;
    }
    if (toPin === 0) return [];
    const volts = (5 * toPin) / (toPin + toGround);
    if (volts > 3.6) return issue('bluetoothLevel');
    return volts < 2.4 ? issue('bluetoothWeak') : [];
  });

/** The library stops everything else for the time of a letter, which moves the pulses of a servo. */
export const servoAndBluetooth: Check = ({ circuit, code }) =>
  code?.headers.includes('Servo.h') && code.headers.includes('SoftwareSerial.h')
    ? [
        {
          key: 'servoAndBluetooth',
          level: 'warning',
          circuit: circuit.parts.filter(({ type }) => type === 'servo').map(({ id }) => id),
        },
      ]
    : [];

/** The pins where a Bluetooth module is wired, if one of them belongs to a serial port of the board and the other does not fit. */
function wrongPair({ netlist }: CheckInput, id: string) {
  const type = netlist.board?.type;
  const pinAt = (leg: string) => reach(netlist, netlist.netOf(id, leg), ['resistor'], id).pins[0];
  const [txd, rxd] = [pinAt('txd'), pinAt('rxd')];
  if (!txd || !rxd || serialAt(type, txd, rxd)) return undefined;
  return controllerOf(type).serials?.find(({ rx, tx }) => txd === rx || (txd === tx && rxd === rx));
}
/** The two pins of a serial port of the board only work together, and crosswise. */
export const serialPair: Check = (input) =>
  ofType(input, 'bluetooth').flatMap(({ id }): Issue[] => {
    const port = wrongPair(input, id);
    if (!port) return [];
    return [{ key: 'serialPair', level: 'stop', values: { pin: port.rx, otherPin: port.tx }, circuit: [id] }];
  });

/** On the Mega only some pins notice a signal by themselves, which both modules need. */
export const listenPins: Check = (input) => {
  const { netlist } = input;
  const { listens, serials = [], remote } = controllerOf(netlist.board?.type);
  const hearing = listens && [...listens, ...serials.map(({ rx }) => rx)].sort(byPin);
  return ofType(input, 'bluetooth', 'ir-receiver').flatMap(({ id, type }): Issue[] => {
    const [leg, pins] = type === 'bluetooth' ? ['txd', hearing] : ['out', remote];
    const [pin] = tiesOf(netlist, netlist.netOf(id, leg)).pins;
    if (!pin || !pins || pins.includes(pin) || (type === 'bluetooth' && wrongPair(input, id))) return [];
    const values = { part: type, leg, pins: pinList(pins) };
    return [{ key: 'listenPins', level: 'stop', values, circuit: [id] }];
  });
};

/** The pressed key only changes when a block looks at the keypad. */
export const keypadNotAsked: Check = ({ code }) => {
  const block = code?.lines.find(({ text, block }) => block && /\bpressedKey\b/.test(text))?.block;
  const asked = /\b(?:newKey|keyDown)\(/.test(code?.text ?? '');
  return block && !asked ? [{ key: 'keypadNotAsked', level: 'warning', block }] : [];
};

/** Both libraries want the same interrupts; only some pins have one of their own. */
export const remoteAndBluetooth: Check = ({ code, netlist }) => {
  const { interrupts, remote } = controllerOf(netlist.board?.type);
  // Where the receiver never works on other pins, `listenPins` has said so.
  if (remote || !code?.headers.includes('SoftwareSerial.h')) return [];
  const line = code.auto.find((item) => item.key === 'define IR_RECEIVE_PIN');
  const pin = line && /\S+$/.exec(line.text)![0];
  const block = code.parts.find(({ type }) => type === 'ir-receiver')?.block;
  return pin && block && !interrupts.includes(pin)
    ? [{ key: 'remoteAndBluetooth', level: 'stop', values: { pins: pinList(interrupts) }, block }]
    : [];
};

/** Above this eight white lights take about 280 mA, more than a USB port should give beside the board. */
const BRIGHTEST = 150;
export const ringBrightness: Check = (input) => {
  const { netlist } = input;
  const fromBoard = ofType(input, 'led-ring').some(({ id }) => tiesOf(netlist, netlist.netOf(id, 'vcc')).power);
  if (!fromBoard) return [];
  return (input.code?.lines ?? []).flatMap(({ text, block }): Issue[] => {
    const value = /^\s*ring\w+\.setBrightness\((\d+)\);/.exec(text)?.[1];
    return block && Number(value) > BRIGHTEST ? [{ key: 'ringBrightness', level: 'warning', block }] : [];
  });
};

export const activeTone: Check = ({ netlist, code }) =>
  (code?.pins ?? []).flatMap(({ pin, actions }): Issue[] => {
    const net = boardNet(netlist, pin);
    if (!net || !actions.sound) return [];
    const active = net.pins.some((end) => netlist.parts.get(end.part)?.type === 'active-buzzer');
    return active ? [{ key: 'activeTone', level: 'warning', block: actions.sound[0]! }] : [];
  });

/** The blocks of a part stay in the program when the part is deleted. */
export const missingParts: Check = ({ circuit, code }) =>
  (code?.parts ?? []).flatMap(({ type, block }): Issue[] =>
    circuit.parts.some((part) => part.type === type)
      ? []
      : [{ key: 'partMissing', level: 'warning', block, values: { part: type } }],
  );
