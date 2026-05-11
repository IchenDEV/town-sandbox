import * as fs from 'fs';
import { WorldData } from '../types';
import { logger } from '../utils/logger';
import { DATA_DIR, WORLD_FILE } from './shared';
import config from '../config';

function ensureDataDir(): boolean {
  if (config.isVercel) return false;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  return true;
}

export function loadWorldData(): WorldData {
  ensureDataDir();
  if (!fs.existsSync(WORLD_FILE)) {
    logger.warn('World file not found, using default data');
    return {
      locations: [],
      items: [],
      worldTime: {
        timestamp: Date.now(),
        year: 2024,
        month: 1,
        day: 1,
        hour: 8,
        minute: 0,
        second: 0,
        dayOfWeek: 1,
        season: 'winter',
        isDaytime: true,
        timeSpeed: 1,
      },
      weather: {
        type: 'sunny',
        temperature: 15,
        humidity: 50,
        windSpeed: 10,
        visibility: 10000,
      },
    };
  }
  const data = fs.readFileSync(WORLD_FILE, 'utf-8');
  return JSON.parse(data);
}

export function saveWorldData(data: WorldData): void {
  if (!ensureDataDir()) {
    logger.warn('saveWorldData() skipped in Vercel runtime; use PostgreSQL for production data.');
    return;
  }
  fs.writeFileSync(WORLD_FILE, JSON.stringify(data, null, 2));
}
