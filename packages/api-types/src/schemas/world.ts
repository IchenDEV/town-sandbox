import { z } from 'zod';

export const getActivityInput = z.object({
  count: z.number().int().positive().default(50),
  agent: z.string().optional(),
  fromDb: z.boolean().default(false),
});
