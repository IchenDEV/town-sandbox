import { Agent } from '../../types';
import { logger } from '../../utils/logger';
import { logActivity as dbLogActivity, getRecentLogs as dbGetRecentLogs, getAgentLogs as dbGetAgentLogs, LogActivityFn, GetRecentLogsFn, GetAgentLogsFn } from '../database';
import type { ActivityLogEntry } from './log-formatting';
import {
  loadLogsFromDatabase,
  persistLogToDatabase,
  getRecentLogsFromDb,
  getAgentLogsFromDb,
  mergeLogs
} from './log-queries';

export type DatabaseService = {
  logActivity: LogActivityFn;
  getRecentLogs: GetRecentLogsFn;
  getAgentLogs: GetAgentLogsFn;
};

const defaultDatabaseService: DatabaseService = {
  logActivity: dbLogActivity,
  getRecentLogs: dbGetRecentLogs,
  getAgentLogs: dbGetAgentLogs
};

class ActivityLogService {
  private logs: ActivityLogEntry[] = [];
  private maxLogs: number = 500;
  private logIdCounter: number = 0;
  private dbEnabled: boolean = false;
  private dbService: DatabaseService;

  constructor(dbService: DatabaseService = defaultDatabaseService) {
    this.dbService = dbService;
    this.addSystemActivity('Town Sandbox initialized', 'System');
  }

  enableDatabase(): void {
    this.dbEnabled = true;
  }

  async loadFromDatabase(): Promise<void> {
    if (!this.dbEnabled) return;
    this.logs = await loadLogsFromDatabase(this.dbService, this.logs, this.maxLogs);
  }

  private generateId(): string {
    return `log_${++this.logIdCounter}_${Date.now()}`;
  }

  log(agent: Agent | { id: string; name: string }, action: string, details?: string, location?: string, target?: string): void {
    const entry: ActivityLogEntry = {
      id: this.generateId(),
      timestamp: Date.now(),
      agentId: agent.id,
      agentName: agent.name,
      action,
      details,
      location,
      target
    };

    this.logs.unshift(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    if (this.dbEnabled) {
      persistLogToDatabase(this.dbService, entry).catch(err => {
        logger.warn('Failed to persist activity log to database:', err);
      });
    }
  }

  addSystemActivity(action: string, details?: string): void {
    const entry: ActivityLogEntry = {
      id: this.generateId(),
      timestamp: Date.now(),
      agentId: 'system',
      agentName: 'System',
      action,
      details
    };

    this.logs.unshift(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    if (this.dbEnabled) {
      persistLogToDatabase(this.dbService, entry).catch(err => {
        logger.warn('Failed to persist system activity log to database:', err);
      });
    }
  }

  async getRecentLogs(count: number = 50, fromDatabase: boolean = false): Promise<ActivityLogEntry[]> {
    const memoryLogs = this.logs.slice(0, count);

    if (!fromDatabase || !this.dbEnabled) {
      return memoryLogs;
    }

    try {
      const dbLogs = await getRecentLogsFromDb(this.dbService, count);
      return mergeLogs(memoryLogs, dbLogs, count);
    } catch (error) {
      logger.warn('Failed to get recent logs from database:', error);
      return memoryLogs;
    }
  }

  async getAgentLogs(agentId: string, count: number = 20, fromDatabase: boolean = false): Promise<ActivityLogEntry[]> {
    const memoryLogs = this.logs.filter(log => log.agentId === agentId).slice(0, count);

    if (!fromDatabase || !this.dbEnabled) {
      return memoryLogs;
    }

    try {
      const dbLogs = await getAgentLogsFromDb(this.dbService, agentId, count);
      return mergeLogs(memoryLogs, dbLogs, count);
    } catch (error) {
      logger.warn('Failed to get agent logs from database:', error);
      return memoryLogs;
    }
  }

  getLocationLogs(locationId: string, count: number = 20): ActivityLogEntry[] {
    return this.logs.filter(log => log.location === locationId).slice(0, count);
  }

  clear(): void {
    this.logs = [];
  }

  getCount(): number {
    return this.logs.length;
  }
}

export const activityLogService = new ActivityLogService();
export { ActivityLogService, type DatabaseService as ActivityDatabaseService };
export type { ActivityLogEntry } from './log-formatting';
