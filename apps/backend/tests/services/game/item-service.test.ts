import { describe, test, expect, beforeEach, mock } from 'bun:test';
import { createInMemoryStore, createMockRunInTransaction } from '../../helpers/mock-db';

const store = createInMemoryStore();

mock.module('../../../src/services/database', () => ({
  runInTransaction: async <T>(fn: (tx: any) => Promise<T>): Promise<T> => {
    return createMockRunInTransaction(store)(fn);
  },
  getAgentInventory: async (agentId: string) => {
    const inv = store.agentInventory.get(agentId) || new Map();
    return Array.from(inv.entries()).map(([itemId, quantity]) => ({ itemId, quantity }));
  },
  getAgentStocks: async () => [],
  databaseService: { db: {}, pool: { query: async () => ({ rows: [], rowCount: 0 }) } },
  db: {},
  pool: { query: async () => ({ rows: [], rowCount: 0 }) },
  initializeDatabase: async () => {},
}));

import { ItemService } from '../../../src/services/game/item-service';
import { WorldService } from '../../../src/services/core/world-service';

const TEST_AGENT_ID = 'item-test-agent';
const TEST_AGENT_ID_2 = 'item-test-agent-2';

describe('ItemService', () => {
  let itemService: ItemService;

  beforeEach(() => {
    store.agents.clear();
    store.agentInventory.clear();
    store.stocks.clear();
    store.agentStocks.clear();

    const worldService = {
      getItem: (id: string) => ({
        apple: { id: 'apple', name: 'Apple', description: 'Fresh apple', type: 'food', price: 10 },
        rice: { id: 'rice', name: 'Rice', description: 'Bag of rice', type: 'food', price: 20 },
      }[id] || null),
    } as unknown as WorldService;
    itemService = new ItemService(worldService);

    store.agents.set(TEST_AGENT_ID, { id: TEST_AGENT_ID, balance: 1000 });
    store.agents.set(TEST_AGENT_ID_2, { id: TEST_AGENT_ID_2, balance: 1000 });
  });

  describe('addItem', () => {
    test('should add item to inventory', async () => {
      await itemService.addItem(TEST_AGENT_ID, 'apple', 3);
      const items = await itemService.getItems(TEST_AGENT_ID);
      const apple = items.find(i => i.item.id === 'apple');
      expect(apple).toBeDefined();
      expect(apple!.quantity).toBe(3);
    });

    test('should add to existing item quantity', async () => {
      await itemService.addItem(TEST_AGENT_ID, 'apple', 2);
      await itemService.addItem(TEST_AGENT_ID, 'apple', 3);
      const items = await itemService.getItems(TEST_AGENT_ID);
      const apple = items.find(i => i.item.id === 'apple');
      expect(apple!.quantity).toBe(5);
    });

    test('should throw for non-existent agent', async () => {
      await expect(itemService.addItem('non-existent', 'apple', 1)).rejects.toThrow('Agent not found');
    });
  });

  describe('removeItem', () => {
    test('should remove item from inventory', async () => {
      await itemService.addItem(TEST_AGENT_ID, 'apple', 5);
      await itemService.removeItem(TEST_AGENT_ID, 'apple', 2);
      const inv = store.agentInventory.get(TEST_AGENT_ID);
      expect(inv?.get('apple')).toBe(3);
    });

    test('should remove item completely when quantity reaches 0', async () => {
      await itemService.addItem(TEST_AGENT_ID, 'apple', 3);
      await itemService.removeItem(TEST_AGENT_ID, 'apple', 3);
      const inv = store.agentInventory.get(TEST_AGENT_ID);
      expect(inv?.has('apple')).toBe(false);
    });

    test('should throw error for insufficient items', async () => {
      await itemService.addItem(TEST_AGENT_ID, 'apple', 2);
      await expect(itemService.removeItem(TEST_AGENT_ID, 'apple', 5)).rejects.toThrow('Insufficient items');
    });

    test('should throw error for non-existent agent', async () => {
      await expect(itemService.removeItem('non-existent', 'apple', 1)).rejects.toThrow('Agent not found');
    });
  });

  describe('buy', () => {
    test('should buy item and deduct balance', async () => {
      await itemService.buy(TEST_AGENT_ID, 'apple', 2);
      const agent = store.agents.get(TEST_AGENT_ID);
      expect(agent!.balance).toBeLessThan(1000);
      const inv = store.agentInventory.get(TEST_AGENT_ID);
      expect(inv?.get('apple')).toBe(2);
    });

    test('should throw for insufficient funds', async () => {
      store.agents.set(TEST_AGENT_ID, { id: TEST_AGENT_ID, balance: 0 });
      await expect(itemService.buy(TEST_AGENT_ID, 'apple', 100)).rejects.toThrow('Insufficient funds');
    });
  });

  describe('sell', () => {
    test('should sell item and add balance', async () => {
      await itemService.addItem(TEST_AGENT_ID, 'apple', 5);
      const balanceBefore = store.agents.get(TEST_AGENT_ID)!.balance as number;
      await itemService.sell(TEST_AGENT_ID, 'apple', 3);
      const balanceAfter = store.agents.get(TEST_AGENT_ID)!.balance as number;
      expect(balanceAfter).toBeGreaterThan(balanceBefore);
    });
  });

  describe('trade', () => {
    test('should trade items between agents', async () => {
      await itemService.addItem(TEST_AGENT_ID, 'apple', 5);
      await itemService.addItem(TEST_AGENT_ID_2, 'rice', 3);
      await itemService.trade(TEST_AGENT_ID, TEST_AGENT_ID_2, 'apple', 'rice', 2, 1);

      const inv1 = store.agentInventory.get(TEST_AGENT_ID)!;
      const inv2 = store.agentInventory.get(TEST_AGENT_ID_2)!;
      expect(inv1.get('apple')).toBe(3);
      expect(inv1.get('rice')).toBe(1);
      expect(inv2.get('rice')).toBe(2);
      expect(inv2.get('apple')).toBe(2);
    });
  });

  describe('getInventorySummary', () => {
    test('should return summary of inventory', async () => {
      await itemService.addItem(TEST_AGENT_ID, 'apple', 3);
      await itemService.addItem(TEST_AGENT_ID, 'rice', 2);
      const summary = await itemService.getInventorySummary(TEST_AGENT_ID);
      expect(summary.apple).toBe(3);
      expect(summary.rice).toBe(2);
    });
  });
});
