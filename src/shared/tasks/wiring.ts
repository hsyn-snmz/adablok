import { propsOf } from '@parts/registry';
import { controllerOf } from '../circuit/board';
import { buildNetlist, type Netlist } from '../circuit/netlist';
import { reach, tiesOf } from '../circuit/paths';
import type { Circuit, PartInstance } from '../project-schema';

export interface WiredLed {
  id: string;
  color: string;
  pin: string;
  /** Level that lights it: LOW when the LED sits between 5V and the pin. */
  on: 0 | 1;
}
const isAnalog = (pin: string) => pin.startsWith('A');

/** Answers questions about the circuit. Any pin and any place on the breadboard is fine. */
export class Wiring {
  readonly netlist: Netlist;
  readonly leds: WiredLed[];

  constructor(readonly circuit: Circuit) {
    this.netlist = buildNetlist(circuit);
    this.leds = this.ofType('led').flatMap((led) => {
      const direct = (leg: string) => tiesOf(this.netlist, this.netlist.netOf(led.id, leg));
      const far = (leg: string) => reach(this.netlist, this.netlist.netOf(led.id, leg), ['resistor'], led.id);
      const between = (pinLeg: string, supplyLeg: string, supply: 'ground' | 'power', on: 0 | 1): WiredLed[] => {
        const pins = far(pinLeg).pins;
        if (pins.length !== 1 || !far(supplyLeg)[supply]) return [];
        // Without a resistor on either side both legs touch the board directly.
        if (direct(pinLeg).pins.length > 0 && direct(supplyLeg)[supply]) return [];
        return [{ id: led.id, color: String(propsOf(led)['color']), pin: pins[0]!, on }];
      };
      return [...between('anode', 'cathode', 'ground', 1), ...between('cathode', 'anode', 'power', 0)];
    });
  }

  private get board() {
    return controllerOf(this.netlist.board?.type);
  }
  private canPwm(pin: string): boolean {
    return this.board.pwm.includes(pin);
  }

  ofType(type: string): PartInstance[] {
    return this.circuit.parts.filter((part) => part.type === type);
  }
  has(type: string, count = 1): boolean {
    return this.ofType(type).length >= count;
  }
  get dimmableLeds(): WiredLed[] {
    return this.leds.filter((led) => this.canPwm(led.pin));
  }

  private ties(part: PartInstance, leg: string) {
    return tiesOf(this.netlist, this.netlist.netOf(part.id, leg));
  }

  /**
   * Parts of a kind whose legs are wired as wanted: `ground`, `power`, `pin`, `analog`, or `sda` and `scl` for the
   * two pins of the board that displays need.
   * Gives the pin of every leg.
   */
  modules(type: string, legs: Record<string, string>): { id: string; pins: Record<string, string> }[] {
    return this.ofType(type).flatMap((part) => {
      const pins: Record<string, string> = {};
      const fits = Object.entries(legs).every(([leg, wanted]) => {
        const ties = this.ties(part, leg);
        if (wanted === 'ground' || wanted === 'power') return ties[wanted] && !(ties.ground && ties.power);
        const pin = ties.pins.find((item) =>
          wanted === 'pin'
            ? true
            : wanted === 'analog'
              ? isAnalog(item)
              : item === this.board.i2c[wanted as 'sda' | 'scl'],
        );
        if (pin) pins[leg] = pin;
        return pin !== undefined;
      });
      return fits ? [{ id: part.id, pins }] : [];
    });
  }

  /** Buttons between a pin and GND, or between a pin with a resistor to GND and 5V. */
  get buttons(): { id: string; pin: string }[] {
    return this.ofType('button').flatMap((button) =>
      [
        ['a1', 'b1'],
        ['b1', 'a1'],
      ].flatMap(([one, other]) => {
        const pin = this.ties(button, one!).pins[0];
        const far = this.ties(button, other!);
        if (!pin || !(far.ground || (far.power && this.pulled(button, one!, 'ground')))) return [];
        return [{ id: button.id, pin }];
      }),
    );
  }
  private pulled(part: PartInstance, leg: string, to: 'ground' | 'power'): boolean {
    return this.netlist.netOf(part.id, leg).pins.some((end) => {
      if (this.netlist.parts.get(end.part)?.type !== 'resistor') return false;
      return tiesOf(this.netlist, this.netlist.netOf(end.part, end.pin === 'a' ? 'b' : 'a'))[to];
    });
  }

  /** Potentiometers with the ends on 5V and GND and the middle on an analog pin. */
  get knobs(): { id: string; pin: string }[] {
    return [
      { a: 'ground', b: 'power' },
      { a: 'power', b: 'ground' },
    ]
      .flatMap((ends) => this.modules('potentiometer', { ...ends, middle: 'analog' }))
      .map(({ id, pins }) => ({ id, pin: pins['middle']! }));
  }

  /** Light sensors that share an analog pin with a resistor; the two sit between 5V and GND. */
  get lightSensors(): { id: string; pin: string }[] {
    return this.ofType('ldr').flatMap((ldr) =>
      [
        ['a', 'b'],
        ['b', 'a'],
      ].flatMap(([one, other]) => {
        const pin = this.ties(ldr, one!).pins.find(isAnalog);
        const far = this.ties(ldr, other!);
        const works =
          (far.power && this.pulled(ldr, one!, 'ground')) || (far.ground && this.pulled(ldr, one!, 'power'));
        return pin && works ? [{ id: ldr.id, pin }] : [];
      }),
    );
  }

  /** Passive buzzers between a pin and GND. */
  get buzzers(): { id: string; pin: string }[] {
    return [
      { plus: 'pin', minus: 'ground' },
      { minus: 'pin', plus: 'ground' },
    ]
      .flatMap((legs) => this.modules('buzzer', legs))
      .map(({ id, pins }) => ({ id, pin: Object.values(pins)[0]! }));
  }

  /** RGB LEDs with each colour on its own power (PWM) pin through a resistor. */
  get rgbLeds(): { id: string; pins: string[] }[] {
    return this.ofType('rgb').flatMap((rgb) => {
      const common = this.ties(rgb, 'common');
      if (!(propsOf(rgb)['common'] === 'anode' ? common.power : common.ground)) return [];
      const pins = ['red', 'green', 'blue'].map((leg) => {
        if (this.ties(rgb, leg).pins.length > 0) return undefined;
        const found = reach(this.netlist, this.netlist.netOf(rgb.id, leg), ['resistor'], rgb.id).pins;
        return found.length === 1 && this.canPwm(found[0]!) ? found[0] : undefined;
      });
      const known = pins.filter((pin) => pin !== undefined);
      return new Set(known).size === 3 ? [{ id: rgb.id, pins: known }] : [];
    });
  }
}
