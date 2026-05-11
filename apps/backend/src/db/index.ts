import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { logger } from '../utils/logger';
import * as schema from './schema';
import config from '../config/index.js';
import { resolvePostgresOptions } from './postgres-options';

const connectionString = process.env.DATABASE_URL ||
  `postgresql://${config.dbUser}:${config.dbPassword}@${config.dbHost}:${config.dbPort}/${config.dbName}`;
type UnsafeParameters = Parameters<postgres.Sql['unsafe']>[1];

// For query purposes
const queryClient = postgres(connectionString, resolvePostgresOptions({
  databaseUrl: connectionString,
  defaultMax: config.dbPoolMax,
  defaultIdleTimeout: 20,
  defaultConnectTimeout: 10,
  supabaseTransactionPooler: config.supabaseTransactionPooler,
}));

export const db = drizzle(queryClient, { schema });

// Legacy compatibility - keep the db object interface similar to before
export const pool = {
  query: async (text: string, params?: unknown[]) => {
    const start = Date.now();
    const res = await queryClient.unsafe(text, params as UnsafeParameters);
    const duration = Date.now() - start;
    logger.debug('Executed query', { text: text.substring(0, 50), duration, rows: res.length });
    return { rows: res, rowCount: res.length };
  },

  getClient: async () => {
    const client = queryClient;
    return client;
  },
};
