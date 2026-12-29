/** Solves the voltages of a small circuit. Node 0 is GND. */

/** Every node leaks a little to GND, so open ones have a voltage too. */
const LEAK = 1e-9;
const CACHE_SIZE = 3000;

export interface Solution {
  volts: Float64Array;
  /** Current through each LED, in amperes. */
  leds: Float64Array;
  /** Nodes that nothing holds at a level. */
  floating: Uint8Array;
  /** Nodes with the same number are joined by something that conducts. */
  islands: Uint16Array;
}

/** A value that can change while the program runs. */
export interface Variable {
  value: number;
}
interface Branch {
  a: number;
  b: number;
  /** Index of the conductance in the state; 0 means open. */
  g: number;
  /** Index of the voltage that pushes current from b to a, or -1. */
  volts: number;
}
interface Led {
  a: number;
  k: number;
  drop: number;
  g: number;
}

export class Network {
  private readonly branches: Branch[] = [];
  private readonly leds: Led[] = [];
  private readonly state: number[] = [];
  private cache = new Map<string, Solution>();

  constructor(readonly size: number) {}

  private variable(value: number): number {
    this.state.push(value);
    return this.state.length - 1;
  }
  set(index: number, value: number): boolean {
    if (this.state[index] === value) return false;
    this.state[index] = value;
    return true;
  }

  /** Returns the number to change its conductance with. */
  resistor(a: number, b: number, ohms: number): number {
    const g = this.variable(1 / ohms);
    this.branches.push({ a, b, g, volts: -1 });
    return g;
  }
  /** A voltage between two nodes behind a resistance: a supply, a battery or an output pin. */
  source(plus: number, minus: number, volts: number, ohms: number): { volts: number; g: number } {
    const branch = { a: plus, b: minus, g: this.variable(1 / ohms), volts: this.variable(volts) };
    this.branches.push(branch);
    return { volts: branch.volts, g: branch.g };
  }
  led(anode: number, cathode: number, drop: number, ohms: number): number {
    this.leds.push({ a: anode, k: cathode, drop, g: 1 / ohms });
    return this.leds.length - 1;
  }

  solve(): Solution {
    const key = this.state.join();
    let solution = this.cache.get(key);
    if (!solution) {
      if (this.cache.size >= CACHE_SIZE) this.cache = new Map();
      this.cache.set(key, (solution = this.compute()));
    }
    return solution;
  }

  private compute(): Solution {
    const lit = this.leds.map(() => false);
    let volts = this.voltages(lit);
    // An LED is either dark or has a fixed voltage across it; a few rounds find out which.
    for (let round = 0; round < 4 * this.leds.length + 4; round++) {
      let worst = -1;
      let error = 1e-6;
      this.leds.forEach(({ a, k, drop }, index) => {
        const over = volts[a]! - volts[k]! - drop;
        const wrong = lit[index] ? -over : over;
        if (wrong > error) {
          worst = index;
          error = wrong;
        }
      });
      if (worst < 0) break;
      lit[worst] = !lit[worst];
      volts = this.voltages(lit);
    }
    const leds = Float64Array.from(this.leds, ({ a, k, drop, g }, index) =>
      lit[index] ? Math.max(0, (volts[a]! - volts[k]! - drop) * g) : 0,
    );
    const islands = this.islands(lit);
    return { volts, leds, islands, floating: Uint8Array.from(islands, (island) => (island === islands[0] ? 0 : 1)) };
  }

  private voltages(lit: boolean[]): Float64Array {
    const n = this.size - 1;
    const width = n + 1;
    const m = new Float64Array(n * width);
    const connect = (a: number, b: number, g: number, current: number) => {
      if (a > 0) {
        m[(a - 1) * width + a - 1]! += g;
        m[(a - 1) * width + n]! += current;
      }
      if (b > 0) {
        m[(b - 1) * width + b - 1]! += g;
        m[(b - 1) * width + n]! -= current;
      }
      if (a > 0 && b > 0) {
        m[(a - 1) * width + b - 1]! -= g;
        m[(b - 1) * width + a - 1]! -= g;
      }
    };
    for (let node = 0; node < n; node++) m[node * width + node] = LEAK;
    for (const { a, b, g, volts } of this.branches) {
      const conductance = this.state[g]!;
      if (conductance > 0 && a !== b) connect(a, b, conductance, volts < 0 ? 0 : this.state[volts]! * conductance);
    }
    this.leds.forEach(({ a, k, drop, g }, index) => {
      if (lit[index] && a !== k) connect(a, k, g, drop * g);
    });

    // The matrix is symmetric with a strong diagonal, so elimination needs no row swaps.
    for (let pivot = 0; pivot < n; pivot++) {
      const row = pivot * width;
      const d = m[row + pivot]!;
      for (let other = pivot + 1; other < n; other++) {
        const factor = m[other * width + pivot]! / d;
        if (factor === 0) continue;
        for (let column = pivot; column < width; column++) m[other * width + column]! -= factor * m[row + column]!;
      }
    }
    const volts = new Float64Array(this.size);
    for (let node = n - 1; node >= 0; node--) {
      let sum = m[node * width + n]!;
      for (let other = node + 1; other < n; other++) sum -= m[node * width + other]! * volts[other + 1]!;
      volts[node + 1] = sum / m[node * width + node]!;
    }
    return volts;
  }

  /** Follows everything that conducts and gives every group of joined nodes a number. */
  private islands(lit: boolean[]): Uint16Array {
    const islands = Uint16Array.from({ length: this.size }, (_, node) => node);
    const links = this.branches.filter(({ g }) => this.state[g]! > 0).map(({ a, b }) => [a, b] as const);
    this.leds.forEach(({ a, k }, index) => {
      if (lit[index]) links.push([a, k]);
    });
    for (let changed = true; changed;) {
      changed = false;
      for (const [a, b] of links) {
        if (islands[a] === islands[b]) continue;
        islands[a] = islands[b] = Math.min(islands[a]!, islands[b]!);
        changed = true;
      }
    }
    return islands;
  }

  /** Current that a source gives, in amperes. */
  sourceCurrent(branch: { volts: number; g: number }, plus: number, minus: number, { volts }: Solution): number {
    return (this.state[branch.volts]! - (volts[plus]! - volts[minus]!)) * this.state[branch.g]!;
  }
}
