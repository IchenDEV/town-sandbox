import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { logger } from '../../utils/logger';
import * as schema from '../../db/schema';
import config from '../../config/index.js';

export interface DatabaseConfig {
  connectionString?: string;
  max?: number;
  idle_timeout?: number;
  connect_timeout?: number;
}

export class DatabaseService {
  private queryClient: postgres.Sql;
  public db: ReturnType<typeof drizzle>;
  public pool: {
    query: (text: string, params?: unknown[]) => Promise<{ rows: unknown[]; rowCount: number }>;
    getClient: () => Promise<postgres.Sql>;
  };

  private connectionString: string;

  constructor(dbConfig?: DatabaseConfig) {
    this.connectionString = dbConfig?.connectionString ||
      process.env.DATABASE_URL ||
      `postgresql://${config.dbUser}:${config.dbPassword}@${config.dbHost}:${config.dbPort}/${config.dbName}`;

    this.queryClient = postgres(this.connectionString, {
      max: dbConfig?.max || 10,
      idle_timeout: dbConfig?.idle_timeout || 20,
      connect_timeout: dbConfig?.connect_timeout || 10,
    });

    this.db = drizzle(this.queryClient, { schema });

    this.pool = {
      query: async (text: string, params?: unknown[]) => {
        const start = Date.now();
        const res = await this.queryClient.unsafe(text, params as any);
        const duration = Date.now() - start;
        logger.debug('Executed query', { text: text.substring(0, 50), duration, rows: res.length });
        return { rows: res, rowCount: res.length };
      },

      getClient: async () => {
        return this.queryClient;
      },
    };

    logger.info('DatabaseService initialized');
  }

  async initializeDatabase(): Promise<void> {
    await this.pool.query('SELECT 1');
    logger.info('Database connection verified');
  }

  async transaction<T>(fn: (tx: any) => Promise<T>): Promise<T> {
    return this.queryClient.begin(async (tx: any) => fn(tx)) as unknown as Promise<T>;
  }
}

export const databaseService = new DatabaseService();
export const db = databaseService.db;
export const pool = databaseService.pool;
export const initializeDatabase = () => databaseService.initializeDatabase();
export const runInTransaction = <T>(fn: (tx: any) => Promise<T>) =>
  databaseService.transaction(fn);
