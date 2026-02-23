import { router } from './init';
import { worldRouter } from './routers/world';
import { economyRouter } from './routers/economy';
import { agentRouter } from './routers/agent';
import { authRouter } from './routers/auth';
import { adminRouter } from './routers/admin';
import { agentActionsRouter } from './routers/agent-actions';
import { i18nRouter } from './routers/i18n';

export const appRouter = router({
  world: worldRouter,
  economy: economyRouter,
  agent: agentRouter,
  auth: authRouter,
  admin: adminRouter,
  agentActions: agentActionsRouter,
  i18n: i18nRouter,
});

export type AppRouter = typeof appRouter;
