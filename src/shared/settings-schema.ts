import { z } from 'zod';

const taskProgress = z.object({ step: z.number().int().min(0), done: z.boolean() });

export const settingsSchema = z.object({
  /** Name of a file in `src/locales`, or null until the first start has chosen one. */
  language: z
    .string()
    .regex(/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/)
    .nullable()
    .default(null),
  blockView: z.enum(['basic', 'all']).default('basic'),
  /** Coloured blocks, or blocks that look like small circuit boards. */
  blockLook: z.enum(['colour', 'board']).default('colour').catch('colour'),
  size: z.enum(['normal', 'large']).default('normal'),
  sound: z.boolean().default(true),
  cppPanelOpen: z.boolean().default(false),
  /** The introduction of the first start was shown. */
  introSeen: z.boolean().default(false),
  tasks: z.record(z.string(), taskProgress).default({}),
  /** Board of new projects: the one that was chosen last. */
  board: z.enum(['uno', 'nano', 'mega']).default('uno').catch('uno'),
  /** Speed at which a Nano took its last program; older ones are slower. */
  nanoSpeed: z
    .union([z.literal(115200), z.literal(57600)])
    .default(115200)
    .catch(115200),
});

export type Settings = z.infer<typeof settingsSchema>;
export const settingsPatchSchema = z.strictObject({
  language: settingsSchema.shape.language.unwrap().optional(),
  blockView: z.enum(['basic', 'all']).optional(),
  blockLook: z.enum(['colour', 'board']).optional(),
  size: z.enum(['normal', 'large']).optional(),
  sound: z.boolean().optional(),
  cppPanelOpen: z.boolean().optional(),
  tasks: z.record(z.string(), taskProgress).optional(),
  board: z.enum(['uno', 'nano', 'mega']).optional(),
});
export type SettingsPatch = z.infer<typeof settingsPatchSchema>;
export const defaultSettings = (): Settings => settingsSchema.parse({});
