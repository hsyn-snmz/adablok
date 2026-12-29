import {
  ADCMuxInputType,
  AVRADC,
  AVREEPROM,
  avrInstruction,
  AVRIOPort,
  AVRSPI,
  AVRTWI,
  AVRUSART,
  CPU,
  EEPROMMemoryBackend,
  PinState,
} from 'avr8js';
import type { LiveState } from '@parts/art-types';
import { propsOf } from '@parts/registry';
import { controllerOf, isBoard, isProgramPin, programPins } from '@shared/circuit/board';
import { boardNet, buildNetlist, type Netlist } from '@shared/circuit/netlist';
import type { Circuit, WireEnd } from '@shared/project-schema';
import { CHIPS } from './chips';
import { parseHex } from './hex';
import { I2cBus } from './i2c';
import { Network, type Solution } from './network';
import type { Meter, PartBehavior, PartContext, SimulatePart } from './part-sim';
import { createTimer } from './timers';

export const CLOCK = 16_000_000;
const PER_MICROSECOND = CLOCK / 1_000_000;
const PIN_OHMS = 25;
const PULL_UP_OHMS = 35_000;
const SUPPLY_OHMS = 0.1;
/** More current than this from the 5V pin counts as a short circuit. */
const SHORT_AMPERES = 3;
const NOISE_EVERY = CLOCK / 500;
const WAITING = 0xffff;
const LONGEST_SKIP = 50 * PER_MICROSECOND;
/** Two rounds of the slowest PWM signal that `analogWrite` makes. */
const PWM_ROUNDS = 2 * 510 * 64;
/** The serial port has more to send while this bit of its register is set. */
const UDRIE = 0x20;
const LONGEST_SENDING = CLOCK / 5;

const files = import.meta.glob<{ simulate: SimulatePart }>('../parts/*/simulate.ts', { eager: true });
const BEHAVIORS = new Map(Object.entries(files).map(([path, file]) => [path.split('/').at(-2)!, file.simulate]));

export interface Program {
  hex: string;
  /** Number of the block that starts at an address of the program; the numbers start at 1. */
  marks?: readonly (readonly [address: number, block: number])[];
  /** Loops with nothing inside; `run` does not stop at each of their rounds. */
  idle?: readonly number[];
  /** Addresses where `delay` asks for the time. */
  waits?: readonly number[];
}

interface BoardPin {
  name: string;
  /** `null` when the pin only measures. */
  port: AVRIOPort | null;
  bit: number;
  /** Node in the network; -1 when nothing else is on the pin. */
  node: number;
  source: { volts: number; g: number } | null;
  state: PinState;
  /** Level the chip reads. */
  level: boolean;
  /** A serial port holds the pin at this level, whatever the program writes to it. */
  held?: PinState;
  /** A serial port listens here. */
  onFall?: () => void;
}

interface MeterState {
  value: () => number;
  now: number;
  sum: number;
  from: number;
  since: number;
  /** Average of the last reading. */
  last: number;
  /** The value is another one than at the last reading. */
  changed: boolean;
}

/** What the voltmeter finds at one of its ends; null when nothing holds the place at a level. */
type Place = { volts: number; island: number } | null;

/** The chip, the circuit around it and the parts. */
export class Engine {
  readonly cpu: CPU;
  private readonly usart: AVRUSART;
  private readonly network: Network;
  /** By the name on the board. */
  private readonly pins = new Map<string, BoardPin>();
  private readonly pinsOf = new Map<AVRIOPort, BoardPin[]>();
  private readonly i2c: { sda: string; scl: string };
  /** Registers that tell whether a serial port is still sending. */
  private readonly sending: number[];
  private readonly parts = new Map<string, PartBehavior>();
  private readonly controls = new Map<string, Map<string, number>>();
  private readonly controlListeners = new Map<string, ((id: string, value: number) => void)[]>();
  private readonly messageListeners = new Map<string, (bytes: Uint8Array) => void>();
  private readonly watched: { node: number; high: boolean; run: (high: boolean) => void }[] = [];
  private readonly settleListeners: (() => void)[] = [];
  private readonly meters: MeterState[] = [];
  /** The small light on the board. */
  private readonly led13: Meter;
  private readonly netlist: Netlist;
  /** Node of every net that is part of the network. */
  private readonly nodes: ReadonlyMap<number, number>;
  private probe: { meter: Meter; remove: () => void; linked: () => boolean; pins: BoardPin[] } | null = null;
  private readonly supply: { volts: number; g: number };
  private readonly supplyNode: number;
  private solution: Solution;
  private settling = false;
  private dirty = true;
  private nextNoise = 0;
  private readonly marks: Uint16Array;
  private readonly input: number[] = [];
  private sentAt = -Infinity;
  private receivedAt = -Infinity;
  private output: number[] = [];

  /** Block that runs now; 0 until the first one starts. */
  block = 0;
  /** Stops before every block; see `run`. */
  stepping = false;
  /** The program stands right before `block`. */
  stopped = false;
  /** The block that runs now is a `delay`. */
  waiting = false;
  /** Address where the block was entered. */
  private entry = -1;
  private readonly idle: ReadonlySet<number>;
  shorted = false;

  constructor(
    circuit: Circuit,
    program: Program,
    private readonly random: () => number = Math.random,
  ) {
    const netlist = buildNetlist(circuit);
    if (!netlist.board) throw new Error('No board');
    const { chip: chipName, analogPins, i2c, serials = [] } = controllerOf(netlist.board.type);
    const chip = CHIPS[chipName];
    this.i2c = i2c;
    this.sending = chip.usarts.map((usart) => usart.UCSRB);
    const code = parseHex(program.hex, chip.flash);
    this.marks = new Uint16Array(code.length);
    for (const [address, block] of program.marks ?? []) this.marks[address >> 1] = block;
    for (const address of program.waits ?? []) this.marks[address >> 1] = WAITING;

    this.idle = new Set(program.idle);

    const cpu = (this.cpu = new CPU(code, chip.memory));
    const ports = new Map(chip.ports.map((config) => [config, new AVRIOPort(cpu, config)]));
    for (const config of chip.timers) createTimer(cpu, config);
    new AVRSPI(cpu, chip.spi, CLOCK);
    new AVREEPROM(cpu, new EEPROMMemoryBackend(chip.eeprom), chip.eepromRegisters);
    this.usart = new AVRUSART(cpu, chip.usarts[0]!, CLOCK);
    this.usart.onByteTransmit = (byte) => {
      this.output.push(byte);
      this.sentAt = cpu.cycles;
    };
    this.usart.onRxComplete = () => {
      this.receivedAt = cpu.cycles;
      this.feedSerial();
    };
    const bus = new I2cBus(new AVRTWI(cpu, chip.twi, CLOCK));

    // Every net with more than one leg becomes a node; GND is node 0.
    const nodes = new Map<number, number>();
    this.netlist = netlist;
    this.nodes = nodes;
    const nodeOf = (part: string, pin: string): number => {
      const { id } = netlist.netOf(part, pin);
      let node = nodes.get(id);
      if (node === undefined) nodes.set(id, (node = nodes.size));
      return node;
    };
    nodeOf(netlist.board.id, 'GND1');
    this.supplyNode = nodeOf(netlist.board.id, '5V');
    const power33 = nodeOf(netlist.board.id, '3V3');
    for (const part of circuit.parts) {
      if (part.type === 'breadboard' || isBoard(part.type)) continue;
      for (const end of partPins(netlist, part.id)) nodeOf(part.id, end);
    }
    const names = programPins(netlist.board.type);
    const nets = names.map((pin) => boardNet(netlist, pin)!);
    const nodeOfPin = nets.map((net) =>
      net.pins.filter((end) => end.part !== netlist.board!.id).length > 0 || nodes.has(net.id) || shared(nets, net)
        ? nodeOf(netlist.board!.id, net.pins.find((end) => end.part === netlist.board!.id)!.pin)
        : -1,
    );
    this.network = new Network(nodes.size);
    this.supply = this.network.source(this.supplyNode, 0, 5, SUPPLY_OHMS);
    this.network.source(power33, 0, 3.3, 0.5);
    names.forEach((name, index) => {
      const node = nodeOfPin[index]!;
      const place = chip.pins.get(name);
      const port = place ? ports.get(place[0])! : null;
      const source = place && node >= 0 ? this.network.source(node, 0, 0, Infinity) : null;
      const pin: BoardPin = { name, port, bit: place?.[1] ?? -1, node, source, state: PinState.Input, level: false };
      this.pins.set(name, pin);
      if (port) this.pinsOf.set(port, [...(this.pinsOf.get(port) ?? []), pin]);
    });
    for (const port of ports.values()) port.addListener(() => this.readPorts(port));
    serials.forEach(({ rx, tx }, index) =>
      this.joinSerial(new AVRUSART(cpu, chip.usarts[index + 1]!, CLOCK), this.pins.get(rx)!, this.pins.get(tx)!),
    );

    const adc = new AVRADC(cpu, chip.adc);
    const readAdc = adc.onADCRead;
    adc.onADCRead = (input) => {
      if (input.type === ADCMuxInputType.SingleEnded && input.channel < analogPins)
        adc.channelValues[input.channel] = this.analog(this.pins.get(`A${input.channel}`)!);
      readAdc(input);
    };

    this.solution = this.network.solve();
    this.led13 = this.meter(() => (this.pins.get('13')!.state === PinState.High ? 1 : 0));
    for (const part of circuit.parts) {
      const simulate = BEHAVIORS.get(part.type);
      if (!simulate) continue;
      const controls = new Map<string, number>();
      const props = propsOf(part);
      for (const [id, value] of Object.entries(props)) if (typeof value === 'number') controls.set(id, value);
      this.controls.set(part.id, controls);
      const behavior = simulate(this.context(part.id, props, controls, (pin) => nodeOf(part.id, pin), netlist, bus));
      if (behavior) this.parts.set(part.id, behavior);
    }
    this.settle();
  }

  // --- The circuit -----------------------------------------------------------------------------------
  private context(
    id: string,
    props: PartContext['props'],
    controls: Map<string, number>,
    node: (pin: string) => number,
    netlist: Netlist,
    bus: I2cBus,
  ): PartContext {
    const { network } = this;
    const changed = (change: boolean) => {
      if (!change) return;
      this.dirty = true;
      if (!this.settling) this.settle();
    };
    const volts = (pin: string, against?: string) =>
      this.solution.volts[node(pin)]! - (against === undefined ? 0 : this.solution.volts[node(against)]!);
    return {
      props,
      resistor: (a, b, ohms) => {
        const g = network.resistor(node(a), node(b), ohms);
        this.dirty = true;
        return { set: (value) => changed(network.set(g, 1 / value)) };
      },
      driver: (pin) => {
        const source = network.source(node(pin), 0, 0, Infinity);
        return {
          set: (value, ohms = PIN_OHMS) => {
            const moved = network.set(source.volts, value ?? 0);
            changed(network.set(source.g, value === null ? 0 : 1 / ohms) || moved);
          },
        };
      },
      battery: (plus, minus, value, ohms) => {
        network.source(node(plus), node(minus), value, ohms);
        this.dirty = true;
      },
      led: (anode, cathode, drop, ohms) => {
        const index = network.led(node(anode), node(cathode), drop, ohms);
        this.dirty = true;
        return this.meter(() => this.solution.leds[index] ?? 0);
      },
      volts,
      voltMeter: (pin, against) => this.meter(() => volts(pin, against)),
      high: (pin) => volts(pin) > 2.5,
      onChange: (pin, run) => {
        this.watched.push({ node: node(pin), high: volts(pin) > 2.5, run });
      },
      onSettle: (run) => {
        this.settleListeners.push(run);
      },
      now: () => this.cpu.cycles / PER_MICROSECOND,
      after: (microseconds, run) => {
        let waiting = true;
        this.cpu.addClockEvent(
          () => {
            if (waiting) run();
          },
          Math.max(1, Math.round(microseconds * PER_MICROSECOND)),
        );
        return { cancel: () => void (waiting = false) };
      },
      control: (control) => controls.get(control) ?? 0,
      onControl: (run) => {
        this.controlListeners.set(id, [...(this.controlListeners.get(id) ?? []), run]);
      },
      onMessage: (run) => void this.messageListeners.set(id, run),
      connected: (pin) => !this.solution.floating[node(pin)],
      wired: (pin) => netlist.netOf(id, pin).pins.length > 1,
      i2c: (address, device) => {
        const at = (pin: string, boardPin: string) => netlist.netOf(id, pin) === boardNet(netlist, boardPin);
        if (at('sda', this.i2c.sda) && at('scl', this.i2c.scl)) bus.add(address, device);
      },
    };
  }

  /** Puts the two ends of the voltmeter somewhere, or takes them away. */
  setProbes(ends: readonly [red: WireEnd, black: WireEnd] | null): void {
    this.probe?.remove();
    this.probe = null;
    if (!ends) return;
    const places = ends.map((end) => this.placeOf(end));
    /** True when both ends were joined at some moment since the last reading. */
    let linked = false;
    const look = (): number => {
      const [red, black] = places.map((place) => place()) as [Place, Place];
      if (!red || !black || red.island !== black.island) return 0;
      linked = true;
      return red.volts - black.volts;
    };
    const meter = this.meter(look);
    const entry = this.meters.at(-1)!;
    entry.now = look();
    this.probe = {
      meter,
      remove: () => this.meters.splice(this.meters.indexOf(entry), 1),
      linked: () => {
        const was = linked;
        linked = false;
        look();
        return was || linked;
      },
      pins: ends.flatMap((end) => this.freePin(end) ?? []),
    };
  }
  /** Average volts between the probes since the last call; null when they are not in the same circuit. */
  readProbes(): number | null {
    if (!this.probe) return null;
    const volts = this.probe.meter.read();
    return this.probe.linked() ? volts : null;
  }

  /** Pin of the board on a net that is not part of the network, because nothing else is on it. */
  private freePin(end: WireEnd): BoardPin | undefined {
    const net = this.netlist.netOf(end.part, end.pin);
    if (this.nodes.has(net.id)) return undefined;
    const pin = net.pins.find((item) => item.part === this.netlist.board!.id && isProgramPin(item.pin));
    return pin && this.pins.get(pin.pin);
  }
  private placeOf(end: WireEnd): () => Place {
    const node = this.nodes.get(this.netlist.netOf(end.part, end.pin).id);
    if (node !== undefined) return () => ({ volts: this.solution.volts[node]!, island: this.solution.islands[node]! });
    const pin = this.freePin(end);
    if (!pin) return () => null;
    return () => {
      if (pin.state === PinState.Input) return null;
      return { volts: pin.state === PinState.Low ? 0 : 5, island: this.solution.islands[0]! };
    };
  }

  private meter(value: () => number): Meter {
    const { cycles } = this.cpu;
    const meter: MeterState = { value, now: 0, sum: 0, from: cycles, since: cycles, last: 0, changed: true };
    this.meters.push(meter);
    return {
      read: () => {
        const { cycles } = this.cpu;
        const time = cycles - meter.from;
        // While the program stands still the last average stays, unless something in the circuit changes.
        if (time > 0) meter.last = (meter.sum + meter.now * (cycles - meter.since)) / time;
        else if (meter.changed) meter.last = meter.now;
        meter.sum = 0;
        meter.from = meter.since = cycles;
        meter.changed = false;
        return meter.last;
      },
    };
  }

  /** A serial port that talks over two pins of the board, bit by bit. */
  private joinSerial(usart: AVRUSART, rx: BoardPin, tx: BoardPin): void {
    const { cpu } = this;
    const bit = () => CLOCK / usart.baudRate;
    const hold = (state: PinState | undefined) => {
      tx.held = state;
      this.readPorts(tx.port!);
    };
    usart.onConfigurationChange = () => hold(usart.txEnable ? PinState.High : undefined);
    usart.onByteTransmit = (byte) => {
      if (!usart.txEnable) return;
      // The start bit is low, then come the eight bits from the smallest to the largest and a stop bit.
      hold(PinState.Low);
      for (let i = 1; i < 10; i++) {
        const high = i === 9 || (byte >> (i - 1)) & 1;
        cpu.addClockEvent(() => hold(high ? PinState.High : PinState.Low), Math.round(i * bit()));
      }
    };
    let receiving = false;
    rx.onFall = () => {
      if (receiving || !usart.rxEnable) return;
      receiving = true;
      let byte = 0;
      for (let i = 0; i < 8; i++)
        cpu.addClockEvent(() => void (byte |= Number(rx.level) << i), Math.round((i + 1.5) * bit()));
      cpu.addClockEvent(
        () => {
          receiving = false;
          usart.writeByte(byte, true);
        },
        Math.round(9.5 * bit()),
      );
    };
  }

  private readPorts(port: AVRIOPort): void {
    for (const pin of this.pinsOf.get(port) ?? []) {
      const state = pin.held ?? port.pinState(pin.bit);
      if (state === pin.state) continue;
      pin.state = state;
      if (!pin.source) {
        this.setLevel(pin, state === PinState.InputPullUp || state === PinState.High);
        // The light on the board has to notice.
        if (pin.name === '13' || this.probe?.pins.includes(pin)) this.dirty = true;
        continue;
      }
      const ohms = state === PinState.Input ? Infinity : state === PinState.InputPullUp ? PULL_UP_OHMS : PIN_OHMS;
      const moved = this.network.set(pin.source.volts, state === PinState.Low || state === PinState.Input ? 0 : 5);
      if (this.network.set(pin.source.g, 1 / ohms) || moved) this.dirty = true;
    }
    if (this.dirty && !this.settling) this.settle();
  }

  private setLevel(pin: BoardPin, level: boolean): void {
    if (pin.level === level || !pin.port) return;
    pin.level = level;
    pin.port.setPin(pin.bit, level);
    if (!level) pin.onFall?.();
  }

  /** Finds the new voltages and tells the chip and the parts, until nothing changes any more. */
  private settle(): void {
    this.settling = true;
    for (let round = 0; this.dirty && round < 30; round++) {
      this.dirty = false;
      const { cycles } = this.cpu;
      const solution = (this.solution = this.network.solve());
      for (const meter of this.meters) {
        meter.sum += meter.now * (cycles - meter.since);
        meter.since = cycles;
        const value = meter.value();
        if (value !== meter.now) meter.changed = true;
        meter.now = value;
      }
      for (const pin of this.pins.values()) {
        if (pin.node < 0 || solution.floating[pin.node]) continue;
        const volts = solution.volts[pin.node]!;
        // Between the two limits the chip keeps what it read before.
        if (volts > 3) this.setLevel(pin, true);
        else if (volts < 1.5) this.setLevel(pin, false);
      }
      for (const item of this.watched) {
        const high = solution.volts[item.node]! > 2.5;
        if (high === item.high) continue;
        item.high = high;
        item.run(high);
      }
      for (const run of this.settleListeners) run();
    }
    this.settling = false;
    if (this.network.sourceCurrent(this.supply, this.supplyNode, 0, this.solution) > SHORT_AMPERES) this.shorted = true;
  }

  /** A pin that is connected to nothing picks up noise. */
  private makeNoise(): void {
    this.nextNoise = this.cpu.cycles + NOISE_EVERY;
    for (const pin of this.pins.values()) {
      const open = pin.node < 0 || this.solution.floating[pin.node];
      if (open && pin.state === PinState.Input) this.setLevel(pin, this.random() < 0.5);
    }
  }

  private analog(pin: BoardPin): number {
    if (pin.node < 0 || this.solution.floating[pin.node]) {
      if (pin.state === PinState.Input) return 1 + this.random() * 1.5;
      return pin.state === PinState.Low ? 0 : 5;
    }
    return this.solution.volts[pin.node]!;
  }

  // --- Used by the worker ------------------------------------------------------------------------------
  /**
   * Runs for a number of clock cycles. While `stepping` it stops earlier, right before a new block,
   * and returns true. It also ends early when 5V and GND touch.
   */
  run(cycles: number): boolean {
    const { cpu, marks } = this;
    const end = cpu.cycles + cycles;
    const step = avrInstruction;
    while (cpu.cycles < end && !this.shorted) {
      if (cpu.cycles >= this.nextNoise) this.makeNoise();
      const mark = marks[cpu.pc]!;
      if (mark !== 0) {
        if (mark === WAITING) this.skipWaiting(end);
        else if (this.stopped) this.stopped = false;
        else if (mark !== this.block || (this.stepping && cpu.pc === this.entry && !this.idle.has(mark))) {
          this.block = mark;
          this.entry = cpu.pc;
          this.waiting = false;
          if (this.stepping) return (this.stopped = true);
        }
      }
      step(cpu);
      cpu.tick();
    }
    return false;
  }

  /**
   * `delay` asks for the time again and again. Moving the clock a little further at each question
   * saves most of the work; interrupts and the other events still come at their exact time.
   */
  private skipWaiting(end: number): void {
    const { cpu } = this;
    this.waiting = true;
    const { nextClockEvent } = cpu as unknown as { nextClockEvent: { cycles: number } | null };
    const next = Math.min(end, cpu.cycles + LONGEST_SKIP, nextClockEvent?.cycles ?? Infinity);
    if (next > cpu.cycles) cpu.cycles = next;
  }

  /**
   * Lets some time pass while the program stands still: only its interrupts run. Written text leaves the board,
   * motors keep their signal, and the lights and the voltmeter see whole rounds of the PWM signals. The few
   * microseconds of a single block would show such a signal as only on or only off.
   */
  glance(): void {
    const { cpu } = this;
    const limit = cpu.cycles + LONGEST_SENDING;
    while (this.sending.some((register) => cpu.data[register]! & UDRIE) && cpu.cycles < limit)
      this.idleUntil(cpu.cycles + CLOCK / 1000);
    for (const meter of this.meters) {
      meter.sum = 0;
      meter.from = meter.since = cpu.cycles;
    }
    this.idleUntil(cpu.cycles + PWM_ROUNDS);
  }
  private idleUntil(end: number): void {
    const { cpu } = this;
    const events = cpu as unknown as { nextClockEvent: { cycles: number } | null };
    const { pc, SP } = cpu;
    while (cpu.cycles < end && !this.shorted) {
      cpu.cycles = Math.max(cpu.cycles, Math.min(end, events.nextClockEvent?.cycles ?? end));
      cpu.tick();
      // An interrupt runs until it returns to the place where the program stands.
      while (cpu.pc !== pc || cpu.SP !== SP) {
        if (cpu.cycles > end + LONGEST_SENDING) {
          // It never comes back; the program goes on inside it.
          this.stopped = false;
          return;
        }
        avrInstruction(cpu);
        cpu.tick();
      }
    }
  }

  setControl(part: string, id: string, value: number): void {
    const controls = this.controls.get(part);
    if (!controls || controls.get(id) === value) return;
    controls.set(id, value);
    for (const run of this.controlListeners.get(part) ?? []) run(id, value);
  }

  /** Letters from the phone to a part. */
  sendMessage(part: string, bytes: Uint8Array): void {
    this.messageListeners.get(part)?.(bytes);
  }

  sendSerial(bytes: Iterable<number>): void {
    this.input.push(...bytes);
    this.feedSerial();
  }
  private feedSerial(): void {
    while (this.input.length > 0 && !this.usart.rxBusy && this.usart.rxEnable) {
      this.usart.writeByte(this.input.shift()!);
    }
  }
  /** Bytes the program has sent since the last call. */
  takeSerial(): Uint8Array {
    if (this.input.length > 0) this.feedSerial();
    const bytes = Uint8Array.from(this.output);
    this.output = [];
    return bytes;
  }
  get baudRate(): number {
    return this.usart.txEnable ? this.usart.baudRate : 0;
  }

  get memory(): DataView {
    return this.cpu.dataView;
  }
  volts(pin: string): number {
    const board = this.pins.get(pin)!;
    return board.node < 0 ? (board.state === PinState.High ? 5 : 0) : this.solution.volts[board.node]!;
  }

  /** What the drawings of the parts and the board show. */
  states(): Record<string, LiveState> {
    const states: Record<string, LiveState> = {};
    for (const [id, part] of this.parts) if (part.state) states[id] = part.state();
    return states;
  }
  boardState(): LiveState {
    const recently = (cycles: number) => this.cpu.cycles - cycles < CLOCK / 20;
    return {
      power: !this.shorted,
      led13: Math.sqrt(this.led13.read()),
      tx: recently(this.sentAt),
      rx: recently(this.receivedAt),
    };
  }
}

const partPins = (netlist: Netlist, part: string) =>
  netlist.nets.flatMap((net) => net.pins.filter((end) => end.part === part).map((end) => end.pin));
/** Two board pins joined by a wire. */
const shared = (nets: { id: number }[], net: { id: number }) => nets.filter((other) => other.id === net.id).length > 1;
