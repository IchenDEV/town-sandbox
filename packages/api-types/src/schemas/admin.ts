import { z } from 'zod';

export const createInviteCodeInput = z.object({
  code: z.string().optional(),
  maxUses: z.number().int().positive().optional(),
  expiresAt: z.string().optional(),
});

export const deleteInviteCodeInput = z.object({
  code: z.string(),
});
