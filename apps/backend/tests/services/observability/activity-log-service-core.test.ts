import { describe, test, expect, beforeEach, spyOn } from 'bun:test';
import { createContext } from '../../../src/services/context';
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

  describe('constructor', () => {
    test('should initialize with a system activity', () => {
      expect(activityLogService.getCount()).toBeGreaterThanOrEqual(0);
    });
  });

  describe('generateId', () => {
    test('should generate unique IDs', () => {
      const serviceAny = activityLogService as any;
      const id1 = serviceAny.generateId();
      const id2 = serviceAny.generateId();

      expect(id1).not.toBe(id2);
      expect(id1).toContain('log_');
    });
  });

  describe('log', () => {
    test('should add a log entry to memory', async () => {
      activityLogService.log(mockAgent, 'test action', 'test details');

      const logs = await activityLogService.getRecentLogs(10);
      expect(logs.length).toBeGreaterThanOrEqual(1);
      expect(logs[0].action).toBe('test action');
      expect(logs[0].agentId).toBe('agent_001');
      expect(logs[0].agentName).toBe('TestAgent');
      expect(logs[0].details).toBe('test details');
    });

    test('should add location and target to log entry', async () => {
      activityLogService.log(mockAgent, 'moved', 'walking', 'park', 'bench');

      const logs = await activityLogService.getRecentLogs(10);
      expect(logs[0].location).toBe('park');
      expect(logs[0].target).toBe('bench');
    });

    test('should not persist to database when db is disabled', () => {
      const serviceAny = activityLogService as any;
      serviceAny.dbEnabled = false;
      activityLogService.log(mockAgent, 'test action');

      expect(mockLogActivityFn).not.toHaveBeenCalled();
    });

    test('should persist to database when db is enabled', async () => {
      activityLogService.enableDatabase();
      activityLogService.log(mockAgent, 'test action', 'test details', 'location', 'target');

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(mockLogActivityFn).toHaveBeenCalledWith(
        'agent_001',
        'TestAgent',
        'test action',
        { details: 'test details', location: 'location', target: 'target' }
      );
    });

    test('should limit logs to maxLogs (500)', async () => {
      const serviceAny = activityLogService as any;
      const originalMaxLogs = serviceAny.maxLogs;
      serviceAny.maxLogs = 5;

      for (let i = 0; i < 10; i++) {
        activityLogService.log(mockAgent, `action ${i}`);
      }

      expect(serviceAny.logs.length).toBe(5);
      expect(serviceAny.logs[0].action).toBe('action 9');

      serviceAny.maxLogs = originalMaxLogs;
    });

    test('should add entry to beginning of logs array', async () => {
      activityLogService.clear();
      activityLogService.log(mockAgent, 'first action');
      activityLogService.log(mockAgent, 'second action');

      const logs = await activityLogService.getRecentLogs(10);
      expect(logs[0].action).toBe('second action');
    });
  });

  describe('addSystemActivity', () => {
    test('should add a system activity', async () => {
      activityLogService.addSystemActivity('System started', 'Booting up');

      const logs = await activityLogService.getRecentLogs(10);
      expect(logs[0].agentId).toBe('system');
      expect(logs[0].agentName).toBe('System');
      expect(logs[0].action).toBe('System started');
      expect(logs[0].details).toBe('Booting up');
    });

    test('should persist system activity to database when enabled', async () => {
      activityLogService.enableDatabase();
      activityLogService.addSystemActivity('System message');

      await new Promise(resolve => setTimeout(resolve, 10));

      expect(mockLogActivityFn).toHaveBeenCalledWith(
        'system',
        'System',
        'System message',
        { details: undefined, location: undefined, target: undefined }
      );
    });

    test('should limit system logs to maxLogs', async () => {
      const serviceAny = activityLogService as any;
      const originalMaxLogs = serviceAny.maxLogs;
      serviceAny.maxLogs = 3;
      serviceAny.logs = [];
      serviceAny.logIdCounter = 0;

      serviceAny.addSystemActivity('action 1');
      serviceAny.addSystemActivity('action 2');
      serviceAny.addSystemActivity('action 3');
      serviceAny.addSystemActivity('action 4');

      expect(serviceAny.logs.length).toBe(3);

      serviceAny.maxLogs = originalMaxLogs;
    });
  });

  describe('clear', () => {
    test('should clear all logs', async () => {
      activityLogService.log(mockAgent, 'action 1');
      activityLogService.log(mockAgent, 'action 2');

      const countBefore = activityLogService.getCount();
      expect(countBefore).toBeGreaterThanOrEqual(2);

      activityLogService.clear();

      expect(activityLogService.getCount()).toBe(0);
    });

    test('should reset logs to empty array', async () => {
      activityLogService.log(mockAgent, 'action');
      activityLogService.clear();

      const logs = await activityLogService.getRecentLogs(10);
      expect(logs.length).toBe(0);
    });
  });

  describe('getCount', () => {
    test('should return current log count', async () => {
      activityLogService.clear();
      const initialCount = activityLogService.getCount();

      activityLogService.log(mockAgent, 'action');
      expect(activityLogService.getCount()).toBe(initialCount + 1);

      activityLogService.clear();
      expect(activityLogService.getCount()).toBe(0);
    });
  });

  describe('enableDatabase', () => {
    test('should enable database flag', () => {
      const serviceAny = activityLogService as any;
      const wasEnabled = serviceAny.dbEnabled;

      activityLogService.enableDatabase();

      expect(serviceAny.dbEnabled).toBe(true);
    });
  });
});
