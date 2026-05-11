import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serveStatic } from '@hono/node-server/serve-static';
import { trpcServer } from '@hono/trpc-server';
import { waitUntil } from '@vercel/functions';
import type { ServerlessTickResult } from '../services/serverless-tick';
import { logger } from '../utils/logger';
import config from '../config';

type TrpcMiddlewareOptions = Parameters<typeof trpcServer>[0];
type TrpcConfig = Pick<TrpcMiddlewareOptions, 'router'> & {
  createContext: NonNullable<TrpcMiddlewareOptions['createContext']>;
};
type BackgroundTaskScheduler = (task: Promise<unknown>) => void;

interface CreateWebAppOptions {
  serveStaticFiles?: boolean;
  initialize?: () => Promise<void>;
  requestTriggeredTicks?: boolean;
  scheduleBackgroundTask?: BackgroundTaskScheduler;
  tickRunner?: {
    runDueTicks: (options?: { now?: number; force?: boolean }) => Promise<ServerlessTickResult>;
  };
  trpc?: TrpcConfig;
}

let initialized = false;
let initializationPromise: Promise<void> | null = null;
let activeTrpcRequests = 0;

export async function initializeApp(): Promise<void> {
  if (initialized) return;
  if (initializationPromise) return initializationPromise;

  initializationPromise = (async () => {
    const { initializeDatabase } = require('../services/database') as typeof import('../services/database');
    const { activityLogService } = require('../services/observability/activity-log-service') as typeof import('../services/observability/activity-log-service');

    try {
      await initializeDatabase();
      logger.info('[Database] Initialized successfully');
      activityLogService.enableDatabase();
      await activityLogService.loadFromDatabase();
      logger.info('[ActivityLog] Database persistence enabled');
    } catch (error) {
      logger.warn('[Database] Failed to initialize, running without persistence:', error);
    } finally {
      initialized = true;
    }
  })();

  return initializationPromise;
}

function isCronAuthorized(authHeader: string | undefined): boolean {
  const secret = process.env.CRON_SECRET;
  return Boolean(secret && authHeader === `Bearer ${secret}`);
}

function getDefaultTickRunner() {
  const { serverlessTickRunner } = require('../services/serverless-tick') as typeof import('../services/serverless-tick');
  return serverlessTickRunner;
}

function getDefaultTrpc() {
  const { appRouter, createContext } = require('../trpc') as typeof import('../trpc');
  const createTrpcContext: TrpcConfig['createContext'] = (_opts, c) =>
    createContext(c) as unknown as ReturnType<TrpcConfig['createContext']>;

  return {
    router: appRouter,
    createContext: createTrpcContext,
  };
}

function scheduleServerlessTask(task: Promise<unknown>) {
  waitUntil(task);
}

export function createWebApp(options: CreateWebAppOptions = {}) {
  const app = new Hono();
  const initialize = options.initialize ?? initializeApp;
  const requestTriggeredTicks = options.requestTriggeredTicks ?? config.isVercel;
  const scheduleBackgroundTask = options.scheduleBackgroundTask ?? scheduleServerlessTask;
  const tickRunner = options.tickRunner ?? getDefaultTickRunner();
  const trpc = options.trpc ?? getDefaultTrpc();

  app.use('*', cors({
    origin: config.corsOrigins,
    credentials: true,
  }));

  app.get('/api/cron/tick', async (c) => {
    if (!isCronAuthorized(c.req.header('Authorization'))) {
      return c.json({ success: false, error: 'Unauthorized' }, 401);
    }

    await initialize();
    const result = await tickRunner.runDueTicks({ force: true });
    return c.json({
      success: result.errors.length === 0,
      ...result,
    }, result.errors.length > 0 ? 500 : 200);
  });

  app.use('/trpc/*', async (_c, next) => {
    activeTrpcRequests++;
    await initialize();
    try {
      await next();
    } finally {
      activeTrpcRequests--;
      if (requestTriggeredTicks && activeTrpcRequests === 0) {
        const tickTask = tickRunner.runDueTicks().catch((error) => {
          logger.warn('[ServerlessTick] Background tick failed:', error);
        });
        scheduleBackgroundTask(tickTask);
      }
    }
  });

  app.use('/trpc/*', trpcServer({
    router: trpc.router,
    createContext: trpc.createContext,
  }));

  if (options.serveStaticFiles) {
    app.use('/*', serveStatic({ root: './dist/client' }));
  }

  return app;
}
