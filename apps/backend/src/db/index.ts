import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { logger } from '../utils/logger';
import * as schema from './schema';
import config from '../config/index.js';

const connectionString = process.env.DATABASE_URL ||
  `postgresql://${config.dbUser}:${config.dbPassword}@${config.dbHost}:${config.dbPort}/${config.dbName}`;

// For query purposes
const queryClient = postgres(connectionString, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
});

export const db = drizzle(queryClient, { schema });

// Legacy compatibility - keep the db object interface similar to before
export const pool = {
  query: async (text: string, params?: unknown[]) => {
    const start = Date.now();
    const res = await queryClient.unsafe(text, params as any);
    const duration = Date.now() - start;
    logger.debug('Executed query', { text: text.substring(0, 50), duration, rows: res.length });
    return { rows: res, rowCount: res.length };
  },

  getClient: async () => {
    const client = queryClient;
    return client;
  },
};
