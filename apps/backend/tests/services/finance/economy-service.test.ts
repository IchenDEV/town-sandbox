import { describe, test, expect, beforeEach } from 'bun:test';
import { EconomyService, type AgentModelFunctions } from '../../../src/services/game/economy-service';
import type { Agent } from '../../../src/types';

function createAgentStore(): { store: Map<string, Agent>; model: AgentModelFunctions } {
  const store = new Map<string, Agent>();
  const model: AgentModelFunctions = {
    loadAgent: async (id) => {
      const agent = store.get(id);
      return agent ? { ...agent } : null;
    },
    saveAgent: async (agent) => {
      store.set(agent.id, { ...agent });
    },
    getOrCreateAgent: async (id, name) => {
      const existing = store.get(id);
      if (existing) return { ...existing };
      const agent: Agent = {
        id, name, balance: 100, location: 'town_square',
        inventory: { items: {} }, quests: {}, createdAt: Date.now(),
      };
      store.set(id, agent);
      return agent;
    },
  };
  return { store, model };
}

const TEST_AGENT_ID = 'economy-test-agent';
const TEST_AGENT_ID_2 = 'economy-test-agent-2';

describe('EconomyService', () => {
  let economyService: EconomyService;
  let agentStore: Map<string, Agent>;

  beforeEach(() => {
    const { store, model } = createAgentStore();
    agentStore = store;
    economyService = new EconomyService(model);

    agentStore.set(TEST_AGENT_ID, {
      id: TEST_AGENT_ID, name: 'Economy Test Agent', balance: 1000,
      location: 'town_square', inventory: { items: {} }, quests: {}, createdAt: Date.now(),
    });
    agentStore.set(TEST_AGENT_ID_2, {
      id: TEST_AGENT_ID_2, name: 'Economy Test Agent 2', balance: 1000,
      location: 'town_square', inventory: { items: {} }, quests: {}, createdAt: Date.now(),
    });
  });

  describe('getBalance', () => {
    test('should return agent balance', async () => {
      const balance = await economyService.getBalance(TEST_AGENT_ID);
      expect(balance).toBe(1000);
    });

    test('should throw error for non-existent agent', async () => {
      await expect(economyService.getBalance('non-existent')).rejects.toThrow('Agent not found');
    });
  });

  describe('addMoney', () => {
    test('should add money to agent balance', async () => {
      const newBalance = await economyService.addMoney(TEST_AGENT_ID, 500);
      expect(newBalance).toBe(1500);
    });

    test('should throw error for non-existent agent', async () => {
      await expect(economyService.addMoney('non-existent', 100)).rejects.toThrow('Agent not found');
    });

    test('should reject non-positive amounts', async () => {
      await expect(economyService.addMoney(TEST_AGENT_ID, 0)).rejects.toThrow('Amount must be a positive number');
      await expect(economyService.addMoney(TEST_AGENT_ID, -10)).rejects.toThrow('Amount must be a positive number');
    });
  });

  describe('deductMoney', () => {
    test('should deduct money from agent balance', async () => {
      const newBalance = await economyService.deductMoney(TEST_AGENT_ID, 300);
      expect(newBalance).toBe(700);
    });

    test('should throw error for insufficient funds', async () => {
      await expect(economyService.deductMoney(TEST_AGENT_ID, 2000)).rejects.toThrow('Insufficient funds');
    });

    test('should throw error for non-existent agent', async () => {
      await expect(economyService.deductMoney('non-existent', 100)).rejects.toThrow('Agent not found');
    });

    test('should reject non-positive amounts', async () => {
      await expect(economyService.deductMoney(TEST_AGENT_ID, 0)).rejects.toThrow('Amount must be a positive number');
      await expect(economyService.deductMoney(TEST_AGENT_ID, -1)).rejects.toThrow('Amount must be a positive number');
    });
  });

  describe('transfer', () => {
    test('should transfer money between agents', async () => {
      await economyService.transfer(TEST_AGENT_ID, TEST_AGENT_ID_2, 200);
      const fromBalance = await economyService.getBalance(TEST_AGENT_ID);
      const toBalance = await economyService.getBalance(TEST_AGENT_ID_2);
      expect(fromBalance).toBe(800);
      expect(toBalance).toBe(1200);
    });

    test('should throw error for insufficient funds', async () => {
      await expect(economyService.transfer(TEST_AGENT_ID, TEST_AGENT_ID_2, 2000)).rejects.toThrow('Insufficient funds');
    });

    test('should throw error for non-existent source agent', async () => {
      await expect(economyService.transfer('non-existent', TEST_AGENT_ID_2, 100)).rejects.toThrow('Source agent not found');
    });

    test('should throw error for non-existent target agent', async () => {
      await expect(economyService.transfer(TEST_AGENT_ID, 'non-existent', 100)).rejects.toThrow('Target agent not found');
    });

    test('should reject self transfer', async () => {
      await expect(economyService.transfer(TEST_AGENT_ID, TEST_AGENT_ID, 100)).rejects.toThrow('Cannot transfer to yourself');
    });

    test('should reject non-positive amount', async () => {
      await expect(economyService.transfer(TEST_AGENT_ID, TEST_AGENT_ID_2, 0)).rejects.toThrow('Amount must be a positive number');
      await expect(economyService.transfer(TEST_AGENT_ID, TEST_AGENT_ID_2, -1)).rejects.toThrow('Amount must be a positive number');
    });
  });

  describe('work', () => {
    test('should add work earnings to balance', async () => {
      const newBalance = await economyService.work(TEST_AGENT_ID, 5);
      expect(newBalance).toBe(1050);
    });

    test('should default to 1 hour', async () => {
      const newBalance = await economyService.work(TEST_AGENT_ID);
      expect(newBalance).toBe(1010);
    });

    test('should throw error for non-existent agent', async () => {
      await expect(economyService.work('non-existent', 1)).rejects.toThrow('Agent not found');
    });

    test('should reject invalid hours', async () => {
      await expect(economyService.work(TEST_AGENT_ID, 0)).rejects.toThrow('Hours must be a positive integer');
      await expect(economyService.work(TEST_AGENT_ID, -1)).rejects.toThrow('Hours must be a positive integer');
      await expect(economyService.work(TEST_AGENT_ID, 1.5)).rejects.toThrow('Hours must be a positive integer');
      await expect(economyService.work(TEST_AGENT_ID, 9)).rejects.toThrow('Hours cannot exceed 8 per action');
    });
  });

  describe('ensureAgent', () => {
    test('should return existing agent', async () => {
      const agent = await economyService.ensureAgent(TEST_AGENT_ID, 'Test Agent');
      expect(agent.id).toBe(TEST_AGENT_ID);
    });

    test('should create new agent if not exists', async () => {
      const agent = await economyService.ensureAgent('new-agent', 'New Agent');
      expect(agent.id).toBe('new-agent');
      expect(agent.name).toBe('New Agent');
    });
  });
});
