import { TRPCError } from '@trpc/server';
import { router, apiKeyProtected } from '../../init';
import { talkInput, broadcastInput, getMyMessagesInput, getInboxInput } from '@town-sandbox/api-types';
import { communicationService } from '../../../services/social/communication-service';
import { activityLogService } from '../../../services/observability/activity-log-service';
import { virtualAgentManager } from '../../../services/agent/virtual-agent-manager';
import { checkRateLimit } from '../../../utils/rate-limiter';
import { sanitizeContent } from '../../../utils/sanitize';

export const socialRouter = router({
  getMyMessages: apiKeyProtected
    .input(getMyMessagesInput)
    .query(async ({ ctx, input }) => {
      return communicationService.getHistory(ctx.agentId, input.limit);
    }),

  getInbox: apiKeyProtected
    .input(getInboxInput)
    .query(async ({ ctx, input }) => {
      const messages = await communicationService.getInboxAsync(
        ctx.agentId, input.since, input.limit, input.includeBroadcast,
      );
      const nextSince = messages.length > 0 ? messages[messages.length - 1]!.timestamp : input.since;
      return { messages, nextSince, hasMore: messages.length >= input.limit };
    }),

  talk: apiKeyProtected
    .input(talkInput)
    .mutation(({ ctx, input }) => {
      checkRateLimit(ctx.agentId, 'message', 15, 60_000);
      if (input.toAgentId === ctx.agentId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Cannot send private message to yourself' });
      }
      const onlineIds = new Set(virtualAgentManager.getConnectedAgents().map((a) => a.id));
      if (!onlineIds.has(input.toAgentId)) {
        throw new TRPCError({ code: 'CONFLICT', message: `Target agent is offline: ${input.toAgentId}` });
      }
      const content = sanitizeContent(input.content.trim());
      const msg = communicationService.sendMessage(ctx.agentId, input.toAgentId, content);
      activityLogService.log(
        { id: ctx.agentId, name: ctx.agentName },
        'SendMessage', `Sent message to ${input.toAgentId}: "${input.content.substring(0, 30)}"`,
        ctx.agent.location || 'unknown',
      );
      return { messageId: msg.id, timestamp: msg.timestamp };
    }),

  broadcast: apiKeyProtected
    .input(broadcastInput)
    .mutation(({ ctx, input }) => {
      checkRateLimit(ctx.agentId, 'message', 15, 60_000);
      const content = sanitizeContent(input.content.trim());
      const msg = communicationService.broadcast(ctx.agentId, content);
      activityLogService.log(
        { id: ctx.agentId, name: ctx.agentName },
        'Broadcast', `"${input.content.substring(0, 50)}"`,
        ctx.agent.location || 'unknown',
      );
      return { messageId: msg.id, timestamp: msg.timestamp };
    }),
});
