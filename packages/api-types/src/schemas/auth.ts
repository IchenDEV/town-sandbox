import { z } from 'zod';

export const registerInput = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  inviteCode: z.string().min(1),
});

export const loginInput = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createAgentInput = z.object({
  agentName: z.string().min(1),
});

export const changePasswordInput = z.object({
  oldPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

export const deleteAgentInput = z.object({
  agentId: z.string(),
});

export const setupInput = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
