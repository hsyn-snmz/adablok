import * as Blockly from 'blockly/core';
import { controllerOf, onlyMeasures, programPins } from '@shared/circuit/board';
import { environment } from '../environment';
import { blockLook } from '../look';
import { GOLD, GOLD_EDGE, INK } from '../palette';
import type { PinUse } from '../types';
import { make, PickField, textWidth, type Choice, type ChoiceGroup } from './base';

const { Svg } = Blockly.utils;
/** Pins of the board that can do a job. */
function pinsFor(use: PinUse, board: string | undefined): string[] {
  const { pwm, interrupts } = controllerOf(board);
  if (use === 'pwm') return pwm;
  if (use === 'interrupt') return interrupts;
  const pins = programPins(board);
  return use === 'analog' ? pins.filter((pin) => pin.startsWith('A')) : pins.filter((pin) => !onlyMeasures(board, pin));
}
const USB = ['0', '1'];
const NO_WIRE = '#59617C';

/** Pin with the colour of its wire and the part behind it. */
export class PinField extends PickField {
  constructor() {
    super('');
  }
  private get use(): PinUse {
    const { state } = this.getSourceBlock() as Blockly.Block & { state?: { use?: PinUse } };
    return state?.use ?? 'any';
  }
  protected override shown(): string {
    return this.getValue() ?? '';
  }
  protected override hint(): string {
    return environment().t('pinField.choose');
  }
  protected override getText_(): string {
    const pin = this.getValue() ?? '';
    const target = pin && environment().facts?.target(pin);
    return target ? `${pin} ${environment().t(`parts.${target.type}.name`)}` : pin;
  }
  protected override paint(): number {
    const pin = this.getValue();
    if (!pin) return super.paint();
    const { facts, t, partPicture } = environment();
    const target = facts?.target(pin);
    const label = target ? t(`parts.${target.type}.name`) : '';
    const picture = target ? partPicture({ id: target.part, type: target.type }) : null;
    const color = facts?.wireColor(pin) ?? NO_WIRE;
    if (blockLook() === 'board') return this.paintPlug(pin, label, picture, color);
    const start = picture ? 78 : 50;
    const width = target ? start + textWidth(label) + 31 : 72;
    this.box(width, 12, '#fff');
    make(
      Svg.PATH,
      {
        d: 'M12 0H40V38H12a12 12 0 0 1-12-12V12A12 12 0 0 1 12 0z',
        style: `fill: ${color}`,
      },
      this.canvas,
    );
    this.write(pin, 20 - textWidth(pin, 700) / 2, '#fff', 700);
    if (picture) make(Svg.IMAGE, { href: picture, x: 45, y: 5, width: 28, height: 28 }, this.canvas);
    if (target) this.write(label, start, INK);
    this.chevron(width - 20);
    return width;
  }
  /** Plug in the colour of the wire, with the part on its label. */
  private paintPlug(pin: string, label: string, picture: string | null, color: string): number {
    const front = 6;
    const paper = front + textWidth(pin, 700) + 26;
    const start = paper + (picture ? 36 : 8);
    const width = label ? start + textWidth(label) + 32 : paper + 28;
    const add = (d: string, style: string) => make(Svg.PATH, { d, style }, this.canvas);
    add('M0 16h8v6h-8z', `fill: ${GOLD}; stroke: ${GOLD_EDGE}`);
    make(
      Svg.RECT,
      { x: front, y: 1, width: width - front, height: 36, rx: 4, style: `fill: ${color}; stroke: rgb(0 0 0 / 45%)` },
      this.canvas,
    );
    add(`M${front + 4} 6v26`, 'fill: none; stroke: rgb(0 0 0 / 27%); stroke-width: 2');
    this.write(pin, front + 14, '#fff', 700);
    make(Svg.RECT, { x: paper, y: 4, width: width - paper - 3, height: 30, rx: 2, style: 'fill: #fff' }, this.canvas);
    if (picture) make(Svg.IMAGE, { href: picture, x: paper + 4, y: 5, width: 28, height: 28 }, this.canvas);
    if (label) this.write(label, start, INK);
    this.chevron(width - 22, INK);
    return width;
  }
  protected override groups(): ChoiceGroup[] {
    const { facts, t, partPicture } = environment();
    const pins = pinsFor(this.use, facts?.board);
    const connected = pins.filter((pin) => facts?.target(pin));
    const choice = (pin: string): Choice => {
      const target = facts?.target(pin);
      if (!target) return { value: pin, label: pin };
      const picture = partPicture({ id: target.part, type: target.type });
      return {
        value: pin,
        label: t(`parts.${target.type}.name`),
        badge: { text: pin, color: facts?.wireColor(pin) ?? NO_WIRE },
        ...(picture ? { picture } : {}),
      };
    };
    const free = pins.filter((pin) => !connected.includes(pin));
    const analog = free.filter((pin) => pin.startsWith('A'));
    const usb = free.filter((pin) => USB.includes(pin));
    const digital = free.filter((pin) => !analog.includes(pin) && !usb.includes(pin));
    // A block that only measures needs no hint about HIGH and LOW.
    const hint = this.use === 'analog' ? {} : { note: t('pinField.analogText') };
    return [
      { title: t('pinField.connected'), choices: connected.map(choice) },
      { title: t('pinField.free'), grid: true, choices: digital.map(choice) },
      { title: t('pinField.analog'), ...hint, grid: true, choices: analog.map(choice) },
      ...(usb.length > 0
        ? [{ title: t('pinField.usb'), note: t('pinField.usbText'), grid: true, choices: usb.map(choice) }]
        : []),
    ].filter((group) => group.choices.length > 0);
  }
}
