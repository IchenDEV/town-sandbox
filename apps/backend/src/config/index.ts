/**
 * Configuration Module
 * Centralized configuration management for the application
 */

interface AppConfig {
  webPort: number;
  nodeEnv: 'development' | 'production';
  dataDir: string;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  timeSpeed: number; // ms per game minute
  isVercel: boolean;
  supabaseTransactionPooler: boolean;
  // Database configuration
  dbHost: string;
  dbPort: number;
  dbName: string;
  dbUser: string;
  dbPassword: string;
  dbPoolMax: number;
  // Security configuration
  jwtSecret: string;
  corsOrigins: string[];
  // Server configuration
  host: string;
}

const DEFAULT_JWT_SECRET = 'town-sandbox-secret';
const isVercel = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
const supabaseTransactionPooler = process.env.SUPABASE_TRANSACTION_POOLER === 'true';
const defaultDbPoolMax = isVercel || supabaseTransactionPooler ? '1' : '10';

const config: AppConfig = {
  webPort: parseInt(process.env.WEB_PORT || '3000', 10),
  nodeEnv: (process.env.NODE_ENV as 'development' | 'production') || 'development',
  dataDir: process.cwd() + '/data',
  logLevel: (process.env.LOG_LEVEL as AppConfig['logLevel']) || 'info',
  timeSpeed: parseInt(process.env.TIME_SPEED || '1000', 10), // 1 real second = 1 game minute
  isVercel,
  supabaseTransactionPooler,
  // Database configuration
  dbHost: process.env.DB_HOST || 'localhost',
  dbPort: parseInt(process.env.DB_PORT || '5432', 10),
  dbName: process.env.DB_NAME || 'town_sandbox',
  dbUser: process.env.DB_USER || 'postgres',
  dbPassword: process.env.DB_PASSWORD || '',
  dbPoolMax: parseInt(process.env.DB_POOL_MAX || defaultDbPoolMax, 10),
  // Security configuration
  jwtSecret: process.env.JWT_SECRET || DEFAULT_JWT_SECRET,
  corsOrigins: process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',')
    : ['http://localhost:5173', 'http://localhost:3000'],
  // Server configuration
  host: process.env.HOST || '0.0.0.0',
};

// Validate production configuration
if (config.nodeEnv === 'production') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === DEFAULT_JWT_SECRET) {
    throw new Error('JWT_SECRET must be set in production');
  }
}

export default config;
export { AppConfig };
