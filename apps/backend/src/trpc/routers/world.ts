import { router, publicProcedure } from '../init';
import { getActivityInput } from '@town-sandbox/api-types';
import { worldService } from '../../services/core/world-service';
import { timeService } from '../../services/core/time-service';
import { activityLogService } from '../../services/observability/activity-log-service';
import { stockService } from '../../services/finance/stock-service';
import { eventService } from '../../services/game/event-service';
import config from '../../config';

export const worldRouter = router({
  getAll: publicProcedure.query(async () => {
    const world = await worldService.getWorldStateAsync();
    return {
      locations: world.locations,
      items: world.items,
      worldTime: timeService.getWorldTime(),
      weather: timeService.getWeather(),
      stocks: config.isVercel ? [] : await stockService.getStocks(),
      events: eventService.getActiveEvents(),
    };
  }),

  getWorld: publicProcedure.query(() => {
    return worldService.getWorldStateAsync();
  }),

  getTime: publicProcedure.query(() => {
    return { time: timeService.getWorldTime(), weather: timeService.getWeather() };
  }),

  getActivity: publicProcedure
    .input(getActivityInput)
    .query(async ({ input }) => {
      const fromDb = input.fromDb || config.isVercel;
      if (input.agent) {
        return activityLogService.getAgentLogs(input.agent, input.count, fromDb);
      }
      return activityLogService.getRecentLogs(input.count, fromDb);
    }),

  getLocations: publicProcedure.query(async () => {
    return (await worldService.getWorldStateAsync()).locations;
  }),

  getItems: publicProcedure.query(() => {
    return worldService.getWorldState().items;
  }),
});
