import { describe, test, expect, beforeEach, spyOn } from 'bun:test';
import { createContext } from '../../../src/services/context';
import type { Agent } from '../../../src/types';

describe('ActivityLogService - getAgentLogs & getLocationLogs', () => {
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

  describe('getAgentLogs', () => {
    test('should filter logs by agentId', async () => {
      const agent2: Agent = { ...mockAgent, id: 'agent_002', name: 'Agent2' };

      activityLogService.log(mockAgent, 'action by agent 1');
      activityLogService.log(agent2, 'action by agent 2');
      activityLogService.log(mockAgent, 'another action by agent 1');

      const agent1Logs = await activityLogService.getAgentLogs('agent_001', 10);
      expect(agent1Logs.length).toBe(2);
      expect(agent1Logs.every(l => l.agentId === 'agent_001')).toBe(true);
    });

    test('should limit logs by count', async () => {
      activityLogService.log(mockAgent, 'action 1');
      activityLogService.log(mockAgent, 'action 2');
      activityLogService.log(mockAgent, 'action 3');

      const logs = await activityLogService.getAgentLogs('agent_001', 2);
      expect(logs.length).toBe(2);
    });

    test('should default to 20 logs', async () => {
      for (let i = 0; i < 30; i++) {
        activityLogService.log(mockAgent, `action ${i}`);
      }

      const logs = await activityLogService.getAgentLogs('agent_001');
      expect(logs.length).toBe(20);
    });

    test('should merge database logs when fromDatabase is true and db enabled', async () => {
      activityLogService.enableDatabase();

      mockGetAgentLogsFn.mockResolvedValue([
        {
          id: 2,
          agent_id: 'agent_001',
          agent_name: 'TestAgent',
          action: 'db_action',
          details: {},
          created_at: new Date(),
        },
      ]);

      activityLogService.log(mockAgent, 'memory_action');

      const logs = await activityLogService.getAgentLogs('agent_001', 10, true);

      const actions = logs.map(l => l.action);
      expect(actions).toContain('memory_action');
      expect(actions).toContain('db_action');
    });

    test('should return memory logs on database error', async () => {
      activityLogService.enableDatabase();
      mockGetAgentLogsFn.mockRejectedValue(new Error('DB error'));

      activityLogService.log(mockAgent, 'memory_action');

      const logs = await activityLogService.getAgentLogs('agent_001', 10, true);

      expect(logs.length).toBeGreaterThanOrEqual(1);
      expect(logs[0].action).toBe('memory_action');
    });

    test('should not query database when db is disabled', async () => {
      const serviceAny = activityLogService as any;
      serviceAny.dbEnabled = false;
      mockGetAgentLogsFn.mockClear();

      mockGetAgentLogsFn.mockResolvedValue([]);

      await activityLogService.getAgentLogs('agent_001', 10, true);

      expect(mockGetAgentLogsFn).not.toHaveBeenCalled();
    });

    test('should convert agent database log format correctly', async () => {
      activityLogService.enableDatabase();

      mockGetAgentLogsFn.mockResolvedValue([
        {
          id: 1,
          agent_id: 'agent_001',
          agent_name: 'TestAgent',
          action: 'agent_db_action',
          details: { details: 'detail', location: 'cafe', target: 'npc1' },
          created_at: new Date('2024-01-01T00:00:00Z'),
        },
      ]);

      const logs = await activityLogService.getAgentLogs('agent_001', 10, true);

      const dbLog = logs.find(l => l.id.startsWith('db_'));
      expect(dbLog).toBeDefined();
      expect(dbLog?.action).toBe('agent_db_action');
      expect(dbLog?.details).toBe('detail');
    });
  });

  describe('getLocationLogs', () => {
    test('should filter logs by location', async () => {
      activityLogService.log(mockAgent, 'action at park', undefined, 'park');
      activityLogService.log(mockAgent, 'action at square', undefined, 'town_square');
      activityLogService.log(mockAgent, 'another at park', undefined, 'park');

      const parkLogs = activityLogService.getLocationLogs('park', 10);
      expect(parkLogs.length).toBe(2);
      expect(parkLogs.every(l => l.location === 'park')).toBe(true);
    });

    test('should limit location logs by count', async () => {
      activityLogService.log(mockAgent, 'action 1', undefined, 'park');
      activityLogService.log(mockAgent, 'action 2', undefined, 'park');
      activityLogService.log(mockAgent, 'action 3', undefined, 'park');

      const logs = activityLogService.getLocationLogs('park', 2);
      expect(logs.length).toBe(2);
    });

    test('should default to 20 logs', async () => {
      for (let i = 0; i < 30; i++) {
        activityLogService.log(mockAgent, `action ${i}`, undefined, 'park');
      }

      const logs = activityLogService.getLocationLogs('park');
      expect(logs.length).toBe(20);
    });

    test('should return empty array when no matching location', async () => {
      activityLogService.log(mockAgent, 'action', undefined, 'park');

      const squareLogs = activityLogService.getLocationLogs('town_square');
      expect(squareLogs.length).toBe(0);
    });
  });
});
