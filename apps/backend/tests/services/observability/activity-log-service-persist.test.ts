import { describe, test, expect, beforeEach, spyOn } from 'bun:test';
import { createContext } from '../../../src/services/context';
import { ActivityLogEntry } from '../../../src/services/observability/activity-log-service';
import type { Agent } from '../../../src/types';

describe('ActivityLogService', () => {
  let activityLogService: ReturnType<typeof createContext>['activityLogService'];
  let mockAgent: Agent;

  let mockLogActivityFn: any;
  let mockGetRecentLogsFn: any;
  let mockGetAgentLogsFn: any;

  beforeEach(() => {
    const context = createContext();
    activityLogService = context.activityLogService;

    mockAgent = {
      id: 'agent_001',
      name: 'TestAgent',
      balance: 100,
      location: 'town_square',
      inventory: { items: {} },
      createdAt: Date.now(),
    };

    mockLogActivityFn = spyOn({}, 'logActivity').mockResolvedValue(undefined);
    mockGetRecentLogsFn = spyOn({}, 'getRecentLogs').mockResolvedValue([]);
    mockGetAgentLogsFn = spyOn({}, 'getAgentLogs').mockResolvedValue([]);

    const serviceAny = activityLogService as any;
    serviceAny.dbService = {
      logActivity: mockLogActivityFn,
      getRecentLogs: mockGetRecentLogsFn,
      getAgentLogs: mockGetAgentLogsFn,
    };
  });

  describe('persistToDatabase', () => {
    test('should be called for log entries when db enabled', async () => {
      activityLogService.enableDatabase();

      activityLogService.log(mockAgent, 'test action');

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(mockLogActivityFn).toHaveBeenCalled();
    });

    test('should format details correctly', async () => {
      activityLogService.enableDatabase();
      activityLogService.log(mockAgent, 'test', 'my details', 'location', 'target');

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(mockLogActivityFn).toHaveBeenCalledWith(
        'agent_001',
        'TestAgent',
        'test',
        { details: 'my details', location: 'location', target: 'target' }
      );
    });
  });

  describe('ActivityLogEntry export', () => {
    test('should export ActivityLogEntry type', () => {
      const entry: ActivityLogEntry = {
        id: 'test',
        timestamp: Date.now(),
        agentId: 'agent',
        agentName: 'Agent',
        action: 'test',
      };
      expect(entry.id).toBe('test');
    });
  });

  describe('persistToDatabase error handling', () => {
    test('should handle database persistence errors gracefully', async () => {
      activityLogService.enableDatabase();

      mockLogActivityFn.mockRejectedValue(new Error('Database connection failed'));

      activityLogService.log(mockAgent, 'action with DB error');

      await new Promise(resolve => setTimeout(resolve, 20));

      const logs = await activityLogService.getRecentLogs(10);
      expect(logs.some(l => l.action === 'action with DB error')).toBe(true);
    });

    test('should handle system activity database persistence errors gracefully', async () => {
      activityLogService.enableDatabase();

      mockLogActivityFn.mockRejectedValue(new Error('Database connection failed'));

      activityLogService.addSystemActivity('system action with DB error');

      await new Promise(resolve => setTimeout(resolve, 20));

      const logs = await activityLogService.getRecentLogs(10);
      expect(logs.some(l => l.action === 'system action with DB error')).toBe(true);
    });
  });
});
