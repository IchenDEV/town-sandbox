import { TRPCError } from '@trpc/server';
import crypto from 'crypto';
import { router, jwtProtected } from '../../init';
import { createAgentInput, deleteAgentInput } from '@town-sandbox/api-types';
import {
  createApiKey,
  getAgent,
  getAgentByName,
  createAgent as dbCreateAgent,
  getApiKeysByUser,
  deleteApiKey,
  deleteAgent,
} from '../../../services/database';
import { invalidateAllAgentsCache } from '../agent';
import { cleanupLegacyAgentFile } from '../../../models';
import { activityLogService } from '../../../services/observability/activity-log-service';

export const agentManagementRouter = router({
  createAgent: jwtProtected
    .input(createAgentInput)
    .mutation(async ({ ctx, input }) => {
      const MAX_AGENTS_PER_USER = 3;
      const existingKeys = await getApiKeysByUser(ctx.user.userId);
      if (existingKeys.length >= MAX_AGENTS_PER_USER) {
        throw new TRPCError({ code: 'FORBIDDEN', message: `Each user can create at most ${MAX_AGENTS_PER_USER} agents` });
      }

      const existingAgent = await getAgentByName(input.agentName);
      if (existingAgent) {
        throw new TRPCError({ code: 'CONFLICT', message: 'Agent name already exists' });
      }

      const agentId = `agent_${crypto.randomBytes(8).toString('hex')}`;
      const apiKey = `ts_${crypto.randomBytes(24).toString('hex')}`;

      await dbCreateAgent(agentId, input.agentName, ctx.user.userId);
      await createApiKey(apiKey, ctx.user.userId, agentId, input.agentName);
      invalidateAllAgentsCache();
      activityLogService.addSystemActivity(`${input.agentName} joined the town`);

      return {
        success: true as const,
        message: 'Agent created successfully',
        agent: { id: agentId, name: input.agentName, balance: 100 },
        apiKey,
      };
    }),

  getMyAgents: jwtProtected.query(async ({ ctx }) => {
    const keys = await getApiKeysByUser(ctx.user.userId);
    const agents = await Promise.all(
      keys.map(async (k) => {
        const agent = await getAgent(k.agentId);
        return {
          agentId: k.agentId,
          agentName: k.agentName,
          apiKey: k.key,
          balance: agent ? parseFloat(agent.balance ?? '0') : 0,
          isActive: k.isActive,
        };
      }),
    );
    return { success: true as const, agents };
  }),

  deleteAgent: jwtProtected
    .input(deleteAgentInput)
    .mutation(async ({ ctx, input }) => {
      const keys = await getApiKeysByUser(ctx.user.userId);
      const key = keys.find((k) => k.agentId === input.agentId);
      if (!key) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not own this agent' });
      }

      await deleteApiKey(key.key);
      await deleteAgent(input.agentId);
      cleanupLegacyAgentFile(input.agentId);
      invalidateAllAgentsCache();
      return { success: true as const, message: 'Agent deleted successfully' };
    }),
});
