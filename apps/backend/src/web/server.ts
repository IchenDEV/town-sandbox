import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { trpcServer } from '@hono/trpc-server';
import { activityLogService } from '../services/observability/activity-log-service';
import { logger } from '../utils/logger';
import config from '../config';
import { initializeDatabase } from '../services/database';
import { appRouter, createContext } from '../trpc';

const app = new Hono();

// Configure CORS using config
const corsOptions = {
  origin: config.corsOrigins,
  credentials: true,
};
app.use('*', cors(corsOptions));

app.use('/trpc/*', trpcServer({
  router: appRouter,
  createContext: (_opts: any, c: any) => createContext(c),
} as any));

app.use('/*', serveStatic({ root: './dist/client' }));

async function initializeApp() {
  try {
    await initializeDatabase();
    logger.info('[Database] Initialized successfully');
    activityLogService.enableDatabase();
    await activityLogService.loadFromDatabase();
    logger.info('[ActivityLog] Database persistence enabled');
  } catch (error) {
    logger.warn('[Database] Failed to initialize, running without persistence:', error);
  }
}

initializeApp();

serve({
  fetch: app.fetch,
  port: config.webPort,
  hostname: config.host,
}, () => {
  logger.info(`[WebServer] HTTP server started on http://${config.host}:${config.webPort}`);
  logger.info(`[WebServer] tRPC endpoint available at http://${config.host}:${config.webPort}/trpc`);
});

export { app };
