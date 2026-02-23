import { router, publicProcedure } from '../init';
import { getActivityInput } from '@town-sandbox/api-types';
import { worldService } from '../../services/core/world-service';
import { timeService } from '../../services/core/time-service';
import { activityLogService } from '../../services/observability/activity-log-service';
import { stockService } from '../../services/finance/stock-service';
import { eventService } from '../../services/game/event-service';

export const worldRouter = router({
  getAll: publicProcedure.query(async () => {
    const world = worldService.getWorldState();
    return {
      locations: world.locations,
      items: world.items,
      worldTime: timeService.getWorldTime(),
      weather: timeService.getWeather(),
      stocks: await stockService.getStocks(),
      events: eventService.getActiveEvents(),
    };
  }),

  getWorld: publicProcedure.query(() => {
    return worldService.getWorldState();
  }),

  getTime: publicProcedure.query(() => {
    return { time: timeService.getWorldTime(), weather: timeService.getWeather() };
  }),

  getActivity: publicProcedure
    .input(getActivityInput)
    .query(async ({ input }) => {
      if (input.agent) {
        return activityLogService.getAgentLogs(input.agent, input.count, input.fromDb);
      }
      return activityLogService.getRecentLogs(input.count, input.fromDb);
    }),

  getLocations: publicProcedure.query(() => {
    return worldService.getWorldState().locations;
  }),

  getItems: publicProcedure.query(() => {
    return worldService.getWorldState().items;
  }),
});
