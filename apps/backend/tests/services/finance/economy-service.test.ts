import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

import { createContext } from '../../../src/services/context';

const TEST_AGENT_ID = 'economy-test-agent';
const TEST_AGENT_FILE = path.join(__dirname, '..', '..', '..', 'data', 'agents', `${TEST_AGENT_ID}.json`);
const TEST_AGENT_ID_2 = 'economy-test-agent-2';
const TEST_AGENT_FILE_2 = path.join(__dirname, '..', '..', '..', 'data', 'agents', `${TEST_AGENT_ID_2}.json`);

const createTestAgent = (id: string, filePath: string, balance: number = 1000) => {
  const agent = {
    id,
    name: 'Economy Test Agent',
    balance,
    location: 'town_square',
    inventory: { items: {} },
    quests: {},
    stocks: undefined,
    createdAt: Date.now()
  };
  fs.writeFileSync(filePath, JSON.stringify(agent, null, 2));
};

describe('EconomyService', () => {
  let economyService: ReturnType<typeof createContext>['economyService'];

  beforeEach(() => {
    // Create fresh service instance for each test
    const context = createContext();
    economyService = context.economyService;

    createTestAgent(TEST_AGENT_ID, TEST_AGENT_FILE, 1000);
    createTestAgent(TEST_AGENT_ID_2, TEST_AGENT_FILE_2, 1000);
  });

  afterEach(() => {
    if (fs.existsSync(TEST_AGENT_FILE)) {
      fs.unlinkSync(TEST_AGENT_FILE);
    }
    if (fs.existsSync(TEST_AGENT_FILE_2)) {
      fs.unlinkSync(TEST_AGENT_FILE_2);
    }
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
      expect(newBalance).toBe(1050); // 1000 + 5 * 10
    });

    test('should default to 1 hour', async () => {
      const newBalance = await economyService.work(TEST_AGENT_ID);
      expect(newBalance).toBe(1010); // 1000 + 1 * 10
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
  });
});
