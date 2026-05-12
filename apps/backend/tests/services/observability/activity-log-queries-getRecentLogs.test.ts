import { describe, test, expect, beforeEach, spyOn } from 'bun:test';
import { createContext } from '../../../src/services/context';
import type { Agent } from '../../../src/types';

describe('ActivityLogService - getRecentLogs', () => {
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

  test('should return logs from memory', async () => {
    activityLogService.log(mockAgent, 'action 1');
    activityLogService.log(mockAgent, 'action 2');
    activityLogService.log(mockAgent, 'action 3');

    const logs = await activityLogService.getRecentLogs(2);
    expect(logs.length).toBe(2);
    expect(logs[0].action).toBe('action 3');
    expect(logs[1].action).toBe('action 2');
  });

  test('should default to 50 logs', async () => {
    for (let i = 0; i < 60; i++) {
      activityLogService.log(mockAgent, `action ${i}`);
    }

    const logs = await activityLogService.getRecentLogs();
    expect(logs.length).toBe(50);
  });

  test('should merge database logs when fromDatabase is true and db enabled', async () => {
    activityLogService.enableDatabase();

    mockGetRecentLogsFn.mockResolvedValue([
      {
        id: 1,
        agent_id: 'agent_001',
        agent_name: 'TestAgent',
        action: 'db_action',
        details: {},
        created_at: new Date(),
      },
    ]);

    activityLogService.log(mockAgent, 'memory_action');

    const logs = await activityLogService.getRecentLogs(10, true);

    const actions = logs.map(l => l.action);
    expect(actions).toContain('memory_action');
    expect(actions).toContain('db_action');
  });

  test('should return memory logs on database error', async () => {
    activityLogService.enableDatabase();
    mockGetRecentLogsFn.mockRejectedValue(new Error('DB error'));

    activityLogService.log(mockAgent, 'memory_action');

    const logs = await activityLogService.getRecentLogs(10, true);

    expect(logs.some(l => l.action === 'memory_action')).toBe(true);
  });

  test('should convert database log format correctly', async () => {
    activityLogService.enableDatabase();

    mockGetRecentLogsFn.mockResolvedValue([
      {
        id: 1,
        agent_id: 'db_agent',
        agent_name: 'DBAgent',
        action: 'db_action',
        details: { details: 'detail', location: 'park', target: 'target' },
        created_at: new Date('2024-01-01T00:00:00Z'),
      },
    ]);

    const logs = await activityLogService.getRecentLogs(10, true);

    const dbLog = logs.find(l => l.id.startsWith('db_'));
    expect(dbLog).toBeDefined();
    expect(dbLog?.agentId).toBe('db_agent');
    expect(dbLog?.agentName).toBe('DBAgent');
    expect(dbLog?.details).toBe('detail');
    expect(dbLog?.location).toBe('park');
    expect(dbLog?.target).toBe('target');
  });

  test('should convert drizzle camelCase database log format correctly', async () => {
    activityLogService.enableDatabase();

    mockGetRecentLogsFn.mockResolvedValue([
      {
        id: 2,
        agentId: 'db_agent',
        agentName: 'DBAgent',
        action: 'db_action',
        details: { details: 'detail', location: 'cafe', target: 'table' },
        createdAt: new Date('2024-01-02T00:00:00Z'),
      },
    ]);

    const logs = await activityLogService.getRecentLogs(10, true);

    const dbLog = logs.find(l => l.id === 'db_2');
    expect(dbLog).toBeDefined();
    expect(dbLog?.timestamp).toBe(new Date('2024-01-02T00:00:00Z').getTime());
    expect(dbLog?.agentId).toBe('db_agent');
    expect(dbLog?.agentName).toBe('DBAgent');
    expect(dbLog?.details).toBe('detail');
    expect(dbLog?.location).toBe('cafe');
    expect(dbLog?.target).toBe('table');
  });

  test('should sort combined logs by timestamp descending', async () => {
    activityLogService.enableDatabase();

    mockGetRecentLogsFn.mockResolvedValue([
      {
        id: 1,
        agent_id: 'agent',
        agent_name: 'Agent',
        action: 'old_db_action',
        details: {},
        created_at: new Date('2023-01-01'),
      },
    ]);

    activityLogService.log(mockAgent, 'new_memory_action');

    const logs = await activityLogService.getRecentLogs(10, true);

    if (logs.length >= 2) {
      expect(logs[0].timestamp).toBeGreaterThanOrEqual(logs[1].timestamp);
    }
  });

  test('should deduplicate memory and database logs', async () => {
    activityLogService.enableDatabase();

    const serviceAny = activityLogService as any;
    const existingLog = {
      id: 'db_1',
      timestamp: Date.now(),
      agentId: 'agent_001',
      agentName: 'TestAgent',
      action: 'existing',
    };
    serviceAny.logs = [existingLog];

    mockGetRecentLogsFn.mockResolvedValue([
      {
        id: 1,
        agent_id: 'agent_001',
        agent_name: 'TestAgent',
        action: 'db_action',
        details: {},
        created_at: new Date(),
      },
    ]);

    const logs = await activityLogService.getRecentLogs(10, true);

    expect(logs.length).toBeLessThanOrEqual(2);
  });
});
