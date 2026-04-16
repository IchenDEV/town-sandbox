import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { trpcServer } from '@hono/trpc-server';
import { handle } from 'hono/vercel';
import { appRouter, createContext } from '../../apps/backend/src/trpc';
import { initializeDatabase } from '../../apps/backend/src/services/database';
import { activityLogService } from '../../apps/backend/src/services/observability/activity-log-service';
import config from '../../apps/backend/src/config';
import { logger } from '../../apps/backend/src/utils/logger';

const app = new Hono();

const corsOptions = {
  origin: config.corsOrigins,
  credentials: true,
};

app.use('*', cors(corsOptions));

let bootPromise: Promise<void> | null = null;

async function ensureInitialized() {
  if (!bootPromise) {
    bootPromise = (async () => {
      try {
        await initializeDatabase();
        logger.info('[Vercel][Database] Initialized successfully');
        activityLogService.enableDatabase();
        await activityLogService.loadFromDatabase();
        logger.info('[Vercel][ActivityLog] Database persistence enabled');
      } catch (error) {
        logger.warn('[Vercel] Failed to initialize database persistence:', error);
      }
    })();
  }

  await bootPromise;
}

app.use('/api/trpc/*', async (c, next) => {
  await ensureInitialized();
  return next();
});

app.use('/api/trpc/*', trpcServer({
  router: appRouter,
  createContext: (_opts: any, c: any) => createContext(c),
} as any));

export default handle(app);
