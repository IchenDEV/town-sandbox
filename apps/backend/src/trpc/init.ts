import { initTRPC, TRPCError } from '@trpc/server';
import type { TRPCContext } from './context';

const t = initTRPC.context<TRPCContext>().create();

export const router = t.router;
export const mergeRouters = t.mergeRouters;
export const publicProcedure = t.procedure;

export const jwtProtected = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Authorization token required' });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

export const apiKeyProtected = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.agent) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'API Key required' });
  }
  return next({ ctx: { ...ctx, agent: ctx.agent, agentId: ctx.agent.id, agentName: ctx.agent.name } });
});

export const adminProtected = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Authorization token required' });
  }
  if (!ctx.isAdmin) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Admin access required' });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});
