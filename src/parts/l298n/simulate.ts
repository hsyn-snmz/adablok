import type { SimulatePart } from '@simulation/part-sim';

const ON = 2;
/** The 5V of the board is too little for the driver. */
const LEAST_VOLTS = 6;

/** Each output joins the motor with the supply or with GND, as its input says. */
export const simulate: SimulatePart = (part) => {
  part.resistor('vs', 'gnd', 2000);
  const outputs = [1, 2, 3, 4].map((number) => ({
    input: `in${number}`,
    enable: number < 3 ? 'ena' : 'enb',
    up: part.resistor(`out${number}`, 'vs', Infinity),
    down: part.resistor(`out${number}`, 'gnd', Infinity),
  }));
  const ready = () => part.connected('gnd') && part.volts('vs', 'gnd') > LEAST_VOLTS;
  const high = (pin: string) => part.connected(pin) && part.volts(pin, 'gnd') > 2.3;
  part.onSettle(() => {
    const on = ready();
    for (const { input, enable, up, down } of outputs) {
      // The jumpers of the module enable a side that nothing else controls.
      const enabled = on && (part.wired(enable) ? high(enable) : true) && part.wired(input);
      up.set(enabled && high(input) ? ON : Infinity);
      down.set(enabled && !high(input) ? ON : Infinity);
    }
  });
  return { state: () => ({ on: ready() }) };
};
