import { z } from 'zod';

export const PROJECT_VERSION = 1;

const id = z.string().min(1).max(64);
const coordinate = z.number().finite().min(-100000).max(100000);

export const partSchema = z.object({
  id,
  type: z.string().min(1).max(40),
  x: coordinate,
  y: coordinate,
  rotation: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]),
  props: z.record(z.string().max(40), z.union([z.string().max(200), z.number().finite(), z.boolean()])),
});
export type PartInstance = z.infer<typeof partSchema>;

/** One end of a wire: a leg of a part or a hole of a breadboard. */
export const endSchema = z.object({ part: id, pin: z.string().min(1).max(20) });
export type WireEnd = z.infer<typeof endSchema>;

export const wireSchema = z.object({
  id,
  from: endSchema,
  to: endSchema,
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});
export type Wire = z.infer<typeof wireSchema>;

export const circuitSchema = z.object({ parts: z.array(partSchema).max(1000), wires: z.array(wireSchema).max(5000) });
export type Circuit = z.infer<typeof circuitSchema>;

export const projectSchema = circuitSchema.extend({
  version: z.literal(PROJECT_VERSION),
  id: z.uuid(),
  name: z.string().trim().min(1).max(80),
  /** Saved state of the block workspace, exactly as Blockly writes it. */
  blocks: z.record(z.string(), z.unknown()).nullable(),
  lastSection: z.enum(['circuit', 'code', 'simulation']),
  /** Set while the project belongs to a task. */
  task: z.string().max(40).optional(),
});
export type Project = z.infer<typeof projectSchema>;
export type ProjectSummary = Omit<Project, 'blocks'> & { modified: number };
