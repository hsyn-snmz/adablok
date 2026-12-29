import type { AVRTWI, TWIEventHandler } from 'avr8js';
import type { I2cDevice } from './part-sim';

/** Passes what the chip sends over SDA and SCL to the parts by their address. */
export class I2cBus implements TWIEventHandler {
  private readonly devices = new Map<number, I2cDevice>();
  private current: I2cDevice | undefined;

  constructor(private readonly twi: AVRTWI) {
    twi.eventHandler = this;
  }
  add(address: number, device: I2cDevice): void {
    this.devices.set(address, device);
  }
  start(): void {
    this.twi.completeStart();
  }
  stop(): void {
    this.current = undefined;
    this.twi.completeStop();
  }
  connectToSlave(address: number): void {
    const device = this.devices.get(address);
    this.current = (device?.present?.() ?? true) ? device : undefined;
    this.current?.start?.();
    this.twi.completeConnect(this.current !== undefined);
  }
  writeByte(value: number): void {
    this.current?.write(value);
    this.twi.completeWrite(this.current !== undefined);
  }
  readByte(): void {
    this.twi.completeRead(this.current?.read?.() ?? 0xff);
  }
}
