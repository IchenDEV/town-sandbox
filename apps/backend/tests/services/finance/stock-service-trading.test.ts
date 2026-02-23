import { describe, test, expect, beforeEach, mock } from 'bun:test';
import { createInMemoryStore, createMockRunInTransaction } from '../../helpers/mock-db';

const store = createInMemoryStore();

mock.module('../../../src/services/database', () => ({
  runInTransaction: async <T>(fn: (tx: any) => Promise<T>): Promise<T> => {
    return createMockRunInTransaction(store)(fn);
  },
  getAgentStocks: async (agentId: string) => {
    const holdings = store.agentStocks.get(agentId) || new Map();
    return Array.from(holdings.entries()).map(([stockId, h]) => ({
      stockId, shares: h.shares, averagePrice: String(h.averagePrice),
    }));
  },
  databaseService: { db: {}, pool: { query: async () => ({ rows: [], rowCount: 0 }) } },
  db: {},
  pool: { query: async () => ({ rows: [], rowCount: 0 }) },
  initializeDatabase: async () => {},
}));

mock.module('../../../src/services/database/database-service', () => ({
  DatabaseService: class { db = {}; pool = { query: async () => ({ rows: [], rowCount: 0 }), getClient: async () => ({}) }; constructor() {} async initializeDatabase() {} async transaction(fn: any) { return fn(async () => []); } },
  databaseService: { db: {}, pool: { query: async () => ({ rows: [], rowCount: 0 }), getClient: async () => ({}) }, initializeDatabase: async () => {}, transaction: async (fn: any) => fn(async () => []) },
  db: {},
  pool: { query: async () => ({ rows: [], rowCount: 0 }) },
  initializeDatabase: async () => {},
  runInTransaction: async <T>(fn: (tx: any) => Promise<T>): Promise<T> => createMockRunInTransaction(store)(fn),
}));

import { StockService } from '../../../src/services/finance/stock-service';

const TEST_AGENT_ID = 'stock-test-agent';
let stockService: InstanceType<typeof StockService>;

describe('StockService Trading', () => {
  beforeEach(async () => {
    store.agents.clear();
    store.stocks.clear();
    store.agentStocks.clear();
    store.agentInventory.clear();

    stockService = new StockService();
    stockService.stop();
    store.agents.set(TEST_AGENT_ID, { id: TEST_AGENT_ID, balance: 1000 });
  });

  describe('buyStock', () => {
    test('should buy stock successfully', async () => {
      const holding = await stockService.buyStock(TEST_AGENT_ID, 'TECH', 1);
      expect(holding).toBeDefined();
      expect(holding.stockId).toBe('TECH');
      expect(holding.quantity).toBe(1);

      const agent = store.agents.get(TEST_AGENT_ID);
      expect(agent!.balance).toBeLessThan(1000);
    });

    test('should throw error for non-existent stock', async () => {
      await expect(stockService.buyStock(TEST_AGENT_ID, 'NONEXISTENT', 5)).rejects.toThrow();
    });

    test('should throw error when investment exceeds 50% of balance', async () => {
      await expect(stockService.buyStock(TEST_AGENT_ID, 'TECH', 100)).rejects.toThrow();
    });

    test('should reject non-positive quantity', async () => {
      await expect(stockService.buyStock(TEST_AGENT_ID, 'TECH', 0)).rejects.toThrow('quantity must be a positive integer');
      await expect(stockService.buyStock(TEST_AGENT_ID, 'TECH', -1)).rejects.toThrow('quantity must be a positive integer');
    });
  });

  describe('sellStock', () => {
    test('should sell stock successfully', async () => {
      store.agents.set(TEST_AGENT_ID, { id: TEST_AGENT_ID, balance: 2000 });
      await stockService.buyStock(TEST_AGENT_ID, 'MEDI', 5);
      const balanceBefore = store.agents.get(TEST_AGENT_ID)!.balance as number;

      const profit = await stockService.sellStock(TEST_AGENT_ID, 'MEDI', 3);
      expect(typeof profit).toBe('number');

      const balanceAfter = store.agents.get(TEST_AGENT_ID)!.balance as number;
      expect(balanceAfter).toBeGreaterThan(balanceBefore);
    });

    test('should throw error for non-existent stock', async () => {
      await expect(stockService.sellStock(TEST_AGENT_ID, 'NONEXISTENT', 5)).rejects.toThrow();
    });

    test('should throw error for insufficient shares', async () => {
      await expect(stockService.sellStock(TEST_AGENT_ID, 'TECH', 1000)).rejects.toThrow();
    });

    test('should remove holding when all shares sold', async () => {
      store.agents.set(TEST_AGENT_ID, { id: TEST_AGENT_ID, balance: 2000 });
      await stockService.buyStock(TEST_AGENT_ID, 'ENERGY', 3);
      await stockService.sellStock(TEST_AGENT_ID, 'ENERGY', 3);

      const portfolio = await stockService.getPortfolio(TEST_AGENT_ID);
      const energyHolding = portfolio.holdings.find((h: any) => h.stockId === 'ENERGY');
      expect(energyHolding).toBeUndefined();
    });

    test('should reject non-positive quantity', async () => {
      store.agents.set(TEST_AGENT_ID, { id: TEST_AGENT_ID, balance: 2000 });
      await stockService.buyStock(TEST_AGENT_ID, 'ENERGY', 3);
      await expect(stockService.sellStock(TEST_AGENT_ID, 'ENERGY', 0)).rejects.toThrow('quantity must be a positive integer');
      await expect(stockService.sellStock(TEST_AGENT_ID, 'ENERGY', -2)).rejects.toThrow('quantity must be a positive integer');
    });
  });

  describe('getPortfolio', () => {
    test('should return portfolio with holdings', async () => {
      store.agents.set(TEST_AGENT_ID, { id: TEST_AGENT_ID, balance: 3000 });
      await stockService.buyStock(TEST_AGENT_ID, 'RETAIL', 3);
      await stockService.buyStock(TEST_AGENT_ID, 'BANK', 2);

      const portfolio = await stockService.getPortfolio(TEST_AGENT_ID);
      expect(portfolio).toBeDefined();
      expect(portfolio.agentId).toBe(TEST_AGENT_ID);
      expect(portfolio.holdings.length).toBeGreaterThan(0);
      expect(portfolio.totalValue).toBeGreaterThan(0);
    });

    test('should return empty portfolio for agent without stocks', async () => {
      const portfolio = await stockService.getPortfolio('non-existent-agent-xyz');
      expect(portfolio).toBeDefined();
      expect(portfolio.holdings).toEqual([]);
      expect(portfolio.totalValue).toBe(0);
      expect(portfolio.profitLoss).toBe(0);
    });
  });
});
