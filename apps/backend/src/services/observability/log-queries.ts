import { logger } from '../../utils/logger';
import type { LogActivityFn, GetRecentLogsFn, GetAgentLogsFn } from '../database';
import type { ActivityLogEntry } from './log-formatting';
import { formatDbRowToEntry } from './log-formatting';

export interface LogDatabaseService {
  logActivity: LogActivityFn;
  getRecentLogs: GetRecentLogsFn;
  getAgentLogs: GetAgentLogsFn;
}

export async function loadLogsFromDatabase(
  dbService: LogDatabaseService,
  existingLogs: ActivityLogEntry[],
  maxLogs: number
): Promise<ActivityLogEntry[]> {
  try {
    const dbLogs = await dbService.getRecentLogs(maxLogs);
    const loadedLogs = dbLogs.map((row: any) => formatDbRowToEntry(row));

    const existingIds = new Set(existingLogs.map(l => l.id));
    const newLogs = loadedLogs.filter(l => !existingIds.has(l.id));

    logger.info(`Loaded ${newLogs.length} activity logs from database`);
    return [...newLogs, ...existingLogs].slice(0, maxLogs);
  } catch (error) {
    logger.warn('Failed to load activity logs from database:', error);
    return existingLogs;
  }
}

export async function persistLogToDatabase(
  dbService: LogDatabaseService,
  entry: ActivityLogEntry
): Promise<void> {
  const details = {
    details: entry.details,
    location: entry.location,
    target: entry.target
  };
  await dbService.logActivity(entry.agentId, entry.agentName, entry.action, details);
}

export async function getRecentLogsFromDb(
  dbService: LogDatabaseService,
  count: number
): Promise<ActivityLogEntry[]> {
  const dbLogs = await dbService.getRecentLogs(count);
  return dbLogs.map((row: any) => formatDbRowToEntry(row));
}

export async function getAgentLogsFromDb(
  dbService: LogDatabaseService,
  agentId: string,
  count: number
): Promise<ActivityLogEntry[]> {
  const dbLogs = await dbService.getAgentLogs(agentId, count);
  return dbLogs.map((row: any) => formatDbRowToEntry(row));
}

export function mergeLogs(
  memoryLogs: ActivityLogEntry[],
  dbLogs: ActivityLogEntry[],
  count: number
): ActivityLogEntry[] {
  const memoryIds = new Set(memoryLogs.map(l => l.id));
  const newDbLogs = dbLogs.filter(l => !memoryIds.has(l.id));
  const combined = [...memoryLogs, ...newDbLogs];
  combined.sort((a, b) => b.timestamp - a.timestamp);
  return combined.slice(0, count);
}
