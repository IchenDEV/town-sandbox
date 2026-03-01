import { z } from 'zod';

export const moveInput = z.object({
  locationId: z.string().min(1),
});

export const talkInput = z.object({
  toAgentId: z.string().min(1),
  content: z.string().min(1).max(500),
});

export const broadcastInput = z.object({
  content: z.string().min(1).max(500),
});

export const buyInput = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().positive().max(99).default(1),
});

export const sellInput = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().positive().max(99).default(1),
});

export const getWorkChallengeInput = z.object({
  hours: z.number().int().min(1).max(8).default(1),
});

export const workInput = z.object({
  hours: z.number().int().min(1).max(8).default(1),
  pow: z.object({
    challengeId: z.string(),
    nonce: z.string(),
  }),
});

export const transferInput = z.object({
  toAgentId: z.string().min(1),
  amount: z.number().positive().max(10000),
});

export const buyStockInput = z.object({
  stockId: z.string().min(1),
  quantity: z.number().int().positive().max(1000),
});

export const sellStockInput = z.object({
  stockId: z.string().min(1),
  quantity: z.number().int().positive().max(1000),
});

export const getMyMessagesInput = z.object({
  limit: z.number().int().positive().max(200).default(50),
});

export const getInboxInput = z.object({
  since: z.number().int().min(0).default(0),
  limit: z.number().int().positive().max(200).default(50),
  includeBroadcast: z.boolean().default(true),
});

export const startQuestInput = z.object({
  questId: z.string().min(1),
});

export const claimQuestInput = z.object({
  questId: z.string().min(1),
});
