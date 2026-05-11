import { readFile } from 'fs/promises';
import { join } from 'path';
import postgres from 'postgres';
import config from '../config';
import { resolvePostgresOptions } from '../db/postgres-options';

const connectionString = process.env.DATABASE_URL ||
  `postgresql://${config.dbUser}:${config.dbPassword}@${config.dbHost}:${config.dbPort}/${config.dbName}`;

async function main(): Promise<void> {
  const sql = postgres(connectionString, resolvePostgresOptions({
    databaseUrl: connectionString,
    defaultMax: 1,
    defaultIdleTimeout: 20,
    defaultConnectTimeout: 10,
    supabaseTransactionPooler: config.supabaseTransactionPooler,
  }));

  try {
    const initSql = await readFile(join(process.cwd(), 'init.sql'), 'utf-8');
    await sql.unsafe(initSql);
    console.log('Database schema initialized.');
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error('Failed to initialize database schema:', error);
  process.exit(1);
});
