import { serve } from '@hono/node-server';
import { logger } from '../utils/logger';
import config from '../config';
import { createWebApp, initializeApp } from './app';

export async function startWebServer() {
  await initializeApp();
  const app = createWebApp({ serveStaticFiles: true });

  serve({
    fetch: app.fetch,
    port: config.webPort,
    hostname: config.host,
  }, () => {
    logger.info(`[WebServer] HTTP server started on http://${config.host}:${config.webPort}`);
    logger.info(`[WebServer] tRPC endpoint available at http://${config.host}:${config.webPort}/trpc`);
  });

  return app;
}
