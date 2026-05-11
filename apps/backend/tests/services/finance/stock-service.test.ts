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
  pool: { query: async () => ({ rows: [], rowCount: 0 }), getClient: async () => ({}) },
  initializeDatabase: async () => {},
  runInTransaction: async <T>(fn: (tx: any) => Promise<T>): Promise<T> => createMockRunInTransaction(store)(fn),
}));

import { StockService } from '../../../src/services/finance/stock-service';

let stockService: InstanceType<typeof StockService>;

describe('StockService', () => {
  beforeEach(async () => {
    store.stocks.clear();
    store.agentStocks.clear();
    stockService = new StockService();
    stockService.stop();
  });

  describe('getStocks', () => {
    test('can run without a background timer', () => {
      const service = new StockService({ startBackgroundUpdates: false });
      expect(service.hasBackgroundTimer()).toBe(false);
    });

    test('should return stocks with required properties', async () => {
      const stocks = await stockService.getStocks();
      const stock = stocks[0];
      expect(stock.id).toBeDefined();
      expect(stock.name).toBeDefined();
      expect(stock.symbol).toBeDefined();
      expect(stock.price).toBeDefined();
      expect(stock.previousPrice).toBeDefined();
      expect(stock.change).toBeDefined();
      expect(stock.changePercent).toBeDefined();
      expect(stock.volume).toBeDefined();
      expect(stock.marketCap).toBeDefined();
      expect(stock.category).toBeDefined();
    });
  });

  describe('getStock', () => {
    test('should return stock by id', async () => {
      const stock = await stockService.getStock('TECH');
      expect(stock).toBeDefined();
      expect(stock?.id).toBe('TECH');
    });

    test('should return null for non-existent stock', async () => {
      const stock = await stockService.getStock('NONEXISTENT');
      expect(stock).toBeNull();
    });
  });

  describe('getStockHistory', () => {
    test('should return empty array for non-existent stock', () => {
      const history = stockService.getStockHistory('NONEXISTENT');
      expect(history).toEqual([]);
    });
  });
});

describe('StockService Initialization', () => {
  beforeEach(async () => {
    store.stocks.clear();
    store.agentStocks.clear();
    stockService = new StockService();
    stockService.stop();
  });

  test('should initialize with 10 stocks', async () => {
    const stocks = await stockService.getStocks();
    expect(stocks.length).toBe(10);
  });

  test('should have stocks from different categories', async () => {
    const stocks = await stockService.getStocks();
    const categories = new Set(stocks.map(s => s.category));
    expect(categories.size).toBeGreaterThan(1);
  });

  test('should have positive prices', async () => {
    const stocks = await stockService.getStocks();
    stocks.forEach(stock => {
      expect(stock.price).toBeGreaterThan(0);
    });
  });
});
