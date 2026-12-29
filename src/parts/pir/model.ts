import type { BuildModel } from '../common/kit';
import { MODULE_PIN, pcb, PCB_TOP, pinNames, pinStrip } from '../common/module-model';

const PINS = [0, 20, 40];

export const model: BuildModel = (kit) => {
  pinStrip(kit, { pins: PINS });
  pcb(kit, { x: -48, y: -172, width: 136, height: 148, color: 'green' });
  kit.print(-48, -66, 136, 42, PCB_TOP, (pen) => pinNames(pen, ['VCC', 'OUT', 'GND'], PINS, -34));
  kit.box(-32, -168, 104, 104, PCB_TOP, 16, kit.paint('#d5dae2'), { r: 6 });
  const dome = kit.ownPaint('#f8fafd', 0.35);
  kit.ball(20, PCB_TOP + 15, -116, [49, 46, 49], dome);
  // The lens has many small windows.
  const line = kit.paint('#c3cad6', 0.5);
  for (const height of [0.35, 0.7, 0.92]) {
    const radius = 49.4 * Math.sqrt(1 - height * height);
    kit.tube(
      Array.from({ length: 25 }, (_, step) => {
        const angle = (step * Math.PI) / 12;
        return [20 + radius * Math.cos(angle), PCB_TOP + 15 + 46.2 * height, -116 + radius * Math.sin(angle)];
      }),
      0.9,
      line,
      48,
    );
  }
  const glow = kit.glow(20, PCB_TOP + 70, -116, 170);
  return {
    end: MODULE_PIN,
    update: (state) => {
      const seen = Boolean(state['seen']);
      dome.color.set(seen ? '#ffcfc2' : '#f8fafd');
      dome.emissive.set(seen ? '#ff3a1c' : '#000');
      dome.emissiveIntensity = 0.3;
      glow(seen ? '#ff5a3c' : null, 0.7);
    },
  };
};
