import type { GeneratedCode } from '@blocks/generator/program';
import type { Circuit } from '../project-schema';
import type { Netlist } from '../circuit/netlist';

export interface CheckInput {
  circuit: Circuit;
  netlist: Netlist;
  /** Null while the project has no blocks yet. */
  code: GeneratedCode | null;
}

/** Values of a message; the interface turns them into names. */
export interface IssueValues {
  pin?: string;
  /** Several pins, already as text. */
  pins?: string;
  sda?: string;
  scl?: string;
  otherPin?: string;
  part?: string;
  leg?: string;
  text?: string;
}
export interface Issue {
  /** Key of the message under `checks`. */
  key: string;
  /** `stop` keeps the program from being uploaded; a `warning` does not. */
  level: 'stop' | 'warning';
  values?: IssueValues;
  /** Parts and wires to point at. */
  circuit?: string[];
  /** Block to point at. */
  block?: string;
}
export type Check = (input: CheckInput) => Issue[];
