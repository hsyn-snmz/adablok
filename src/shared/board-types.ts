import type { CompileProblem } from './compile-types';

export interface Board {
  /** Name of the port, such as `COM3`. */
  port: string;
  /** `arduino`: made by Arduino. `maybe`: a USB chip of clones and older boards, which other devices use too. */
  kind: 'arduino' | 'maybe';
}

export interface UploadProblem {
  ok: false;
  /**
   * `gone`: no board at the port. `busy`: another program uses it. `silent`: nothing that answers like the board of the project.
   * `interrupted`: it stopped halfway.
   */
  problem: 'gone' | 'busy' | 'silent' | 'interrupted' | 'missing';
  detail: string;
}
export type UploadResult = { ok: true } | UploadProblem | CompileProblem;

/** How far an upload is; `part` goes from 0 to 1. */
export type UploadProgress = { step: 'preparing' } | { step: 'sending'; part: number };

export type BoardSerial = { text: string } | { closed: true };
export type DriverResult = 'installed' | 'restart' | 'cancelled' | 'failed';
