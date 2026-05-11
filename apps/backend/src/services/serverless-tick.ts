import { stockService } from './finance/stock-service';
import { economyController } from './economy/economy-controller';
import { eventService } from './game/event-service';
import { ServerlessTickRunner } from './serverless-tick-runner';

export { ServerlessTickRunner };
export type { ServerlessTickResult } from './serverless-tick-runner';

export const serverlessTickRunner = new ServerlessTickRunner({
  stockService,
  economyController,
  eventService,
}, {
  initialLastTickAt: Date.now(),
  stockIntervalMs: 5 * 60_000,
  economyIntervalMs: 2 * 60_000,
});
