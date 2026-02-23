import { z } from 'zod';

export const getMessagesInput = z.object({
  count: z.number().int().positive().default(50),
});

export const getAgentInventoryInput = z.object({
  agentId: z.string(),
});

export const getAgentStocksInput = z.object({
  agentId: z.string(),
});
