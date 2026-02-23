import { TRPCError } from '@trpc/server';
import { router, apiKeyProtected } from '../../init';
import { moveInput } from '@town-sandbox/api-types';
import { locationService } from '../../../services/game/location-service';
import { activityLogService } from '../../../services/observability/activity-log-service';
import { virtualAgentManager } from '../../../services/agent/virtual-agent-manager';
import { checkRateLimit } from '../../../utils/rate-limiter';

export const movementRouter = router({
  getMe: apiKeyProtected.query(async ({ ctx }) => {
    const location = await locationService.getAgentLocation(ctx.agentId);
    return {
      id: ctx.agent.id,
      name: ctx.agent.name,
      balance: ctx.agent.balance,
      location: location ? { id: location.id, name: location.name } : null,
      level: ctx.agent.level,
      experience: ctx.agent.experience,
      reputation: ctx.agent.reputation,
    };
  }),

  getLocation: apiKeyProtected.query(async ({ ctx }) => {
    const location = await locationService.getAgentLocation(ctx.agentId);
    if (!location) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Location not found' });
    }
    return { locationId: location.id, locationName: location.name, description: location.description };
  }),

  move: apiKeyProtected
    .input(moveInput)
    .mutation(async ({ ctx, input }) => {
      checkRateLimit(ctx.agentId, 'move', 10, 60_000);
      const location = await locationService.moveTo(ctx.agentId, input.locationId);
      virtualAgentManager.updateAgentLocation(ctx.agentId, input.locationId);
      activityLogService.log(
        { id: ctx.agentId, name: ctx.agentName },
        'Moved', `Arrived at ${location.name}`, input.locationId,
      );
      return { locationId: location.id, locationName: location.name };
    }),
});
