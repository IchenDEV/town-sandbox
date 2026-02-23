import { describe, test, expect, beforeEach, spyOn } from 'bun:test';
import { createContext } from '../../../src/services/context';
import type { Agent } from '../../../src/types';

describe('ActivityLogService - loadFromDatabase', () => {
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

  describe('loadFromDatabase', () => {
    test('should do nothing when db is disabled', async () => {
      const serviceAny = activityLogService as any;
      serviceAny.dbEnabled = false;
      mockGetRecentLogsFn.mockClear();

      mockGetRecentLogsFn.mockResolvedValue([]);

      await activityLogService.loadFromDatabase();

      expect(mockGetRecentLogsFn).not.toHaveBeenCalled();
    });

    test('should load logs from database when enabled', async () => {
      activityLogService.enableDatabase();

      const dbLogs = [
        {
          id: 1,
          agent_id: 'agent_001',
          agent_name: 'TestAgent',
          action: 'db_action',
          details: { details: 'detail', location: 'park', target: 'bench' },
          created_at: new Date('2024-01-01'),
        },
      ];
      mockGetRecentLogsFn.mockResolvedValue(dbLogs);

      await activityLogService.loadFromDatabase();

      const logs = await activityLogService.getRecentLogs(10);
      expect(logs.some(l => l.action === 'db_action')).toBe(true);
    });

    test('should merge and deduplicate logs', async () => {
      activityLogService.enableDatabase();

      activityLogService.log(mockAgent, 'existing action');
      const serviceAny = activityLogService as any;
      if (serviceAny.logs.length > 0) {
        serviceAny.logs[0].id = 'db_1';
      }

      const dbLogs = [
        {
          id: 1,
          agent_id: 'agent_001',
          agent_name: 'TestAgent',
          action: 'existing action',
          details: {},
          created_at: new Date(),
        },
        {
          id: 2,
          agent_id: 'agent_001',
          agent_name: 'TestAgent',
          action: 'new db action',
          details: {},
          created_at: new Date(),
        },
      ];
      mockGetRecentLogsFn.mockResolvedValue(dbLogs);

      await activityLogService.loadFromDatabase();

      const logs = await activityLogService.getRecentLogs(10);
      const actions = logs.map(l => l.action);
      expect(actions.filter(a => a === 'existing action').length).toBe(1);
      expect(actions).toContain('new db action');
    });

    test('should handle database errors gracefully', async () => {
      activityLogService.enableDatabase();
      mockGetRecentLogsFn.mockRejectedValue(new Error('DB error'));

      await activityLogService.loadFromDatabase();
    });

    test('should add loaded logs to beginning', async () => {
      activityLogService.enableDatabase();

      activityLogService.log(mockAgent, 'existing action');

      const dbLogs = [
        {
          id: 1,
          agent_id: 'agent_001',
          agent_name: 'TestAgent',
          action: 'loaded action',
          details: {},
          created_at: new Date(),
        },
      ];
      mockGetRecentLogsFn.mockResolvedValue(dbLogs);

      await activityLogService.loadFromDatabase();

      const logs = await activityLogService.getRecentLogs(10);
      expect(logs[0].action).toBe('loaded action');
    });

    test('should limit logs after loading', async () => {
      activityLogService.enableDatabase();
      const serviceAny = activityLogService as any;
      const originalMaxLogs = serviceAny.maxLogs;
      serviceAny.maxLogs = 3;
      serviceAny.logs = [];
      serviceAny.logIdCounter = 0;

      serviceAny.addSystemActivity('initial');

      const dbLogs = [
        { id: 1, agent_id: 'a', agent_name: 'A', action: 'action1', details: {}, created_at: new Date() },
        { id: 2, agent_id: 'a', agent_name: 'A', action: 'action2', details: {}, created_at: new Date() },
        { id: 3, agent_id: 'a', agent_name: 'A', action: 'action3', details: {}, created_at: new Date() },
        { id: 4, agent_id: 'a', agent_name: 'A', action: 'action4', details: {}, created_at: new Date() },
      ];
      mockGetRecentLogsFn.mockResolvedValue(dbLogs);

      await serviceAny.loadFromDatabase();

      expect(serviceAny.logs.length).toBeLessThanOrEqual(3);

      serviceAny.maxLogs = originalMaxLogs;
    });
  });
});
