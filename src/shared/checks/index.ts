import type { GeneratedCode } from '@blocks/generator/program';
import { buildNetlist } from '../circuit/netlist';
import type { Circuit } from '../project-schema';
import { buttonOtherLeg, buttonSameRow, ledResistor, ledReversed, openLegs } from './parts';
import {
  activeTone,
  batteries,
  bluetoothLevel,
  commonGround,
  dividers,
  driverBattery,
  keypadNotAsked,
  lcdLetters,
  lcdPins,
  listenPins,
  missingParts,
  modulePower,
  motorOnPin,
  onlyFiveVolts,
  ownSupply,
  remoteAndBluetooth,
  ringAndServo,
  ringBrightness,
  serialPair,
  servoAndBluetooth,
  servoAndPwm,
  stepperOnBoard,
  stepperSpeed,
} from './modules';
import { boardPins, emptyPins, pinModes, serialStart, toneAndPwm, unfinished } from './program';
import { outputOnSupply, shortCircuit, usbPins } from './supply';
import type { Check, Issue } from './types';

export type { Issue } from './types';

const CHECKS: Check[] = [
  shortCircuit,
  outputOnSupply,
  batteries,
  onlyFiveVolts,
  modulePower,
  unfinished,
  missingParts,
  ledResistor,
  ledReversed,
  buttonSameRow,
  buttonOtherLeg,
  openLegs,
  usbPins,
  boardPins,
  emptyPins,
  pinModes,
  serialStart,
  toneAndPwm,
  servoAndBluetooth,
  servoAndPwm,
  ringAndServo,
  ringBrightness,
  activeTone,
  motorOnPin,
  driverBattery,
  commonGround,
  dividers,
  lcdPins,
  lcdLetters,
  bluetoothLevel,
  serialPair,
  listenPins,
  remoteAndBluetooth,
  ownSupply,
  stepperOnBoard,
  stepperSpeed,
  keypadNotAsked,
];

/** Looks for mistakes in the circuit and the blocks. The ones that stop an upload come first. */
export function checkProject(circuit: Circuit, code: GeneratedCode | null): Issue[] {
  const input = { circuit, code, netlist: buildNetlist(circuit) };
  const issues = CHECKS.flatMap((check) => check(input));
  return [...issues.filter((issue) => issue.level === 'stop'), ...issues.filter((issue) => issue.level === 'warning')];
}
