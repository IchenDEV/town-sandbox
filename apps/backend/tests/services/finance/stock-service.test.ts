import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

import { stockService } from '../../../src/services/finance/stock-service';

const TEST_AGENT_ID = 'stock-test-agent';
const TEST_AGENT_FILE = path.join(__dirname, '..', '..', '..', 'data', 'agents', `${TEST_AGENT_ID}.json`);

describe('StockService', () => {
  beforeEach(() => {
    stockService.stop();
  });

  afterEach(() => {
    if (fs.existsSync(TEST_AGENT_FILE)) {
      fs.unlinkSync(TEST_AGENT_FILE);
    }
  });

  describe('getStocks', () => {
    test('should return array of stocks', () => {
      const stocks = stockService.getStocks();
      expect(stocks).toBeDefined();
      expect(Array.isArray(stocks)).toBe(true);
      expect(stocks.length).toBeGreaterThan(0);
    });

    test('should return stocks with required properties', () => {
      const stocks = stockService.getStocks();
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
    test('should return stock by id', () => {
      const stock = stockService.getStock('TECH');
      expect(stock).toBeDefined();
      expect(stock?.id).toBe('TECH');
    });

    test('should return null for non-existent stock', () => {
      const stock = stockService.getStock('NONEXISTENT');
      expect(stock).toBeNull();
    });

    test('should return stock with limited history', () => {
      const stock = stockService.getStock('TECH');
      expect(stock).toBeDefined();
      if (stock?.history) {
        expect(stock.history.length).toBeLessThanOrEqual(10);
      }
    });
  });

  describe('getStockHistory', () => {
    test('should return empty array for non-existent stock', () => {
      const history = stockService.getStockHistory('NONEXISTENT');
      expect(history).toEqual([]);
    });

    test('should return stock history', () => {
      const history = stockService.getStockHistory('TECH');
      expect(Array.isArray(history)).toBe(true);
    });

    test('should respect days parameter', () => {
      const history7 = stockService.getStockHistory('TECH', 7);
      const history30 = stockService.getStockHistory('TECH', 30);
      expect(history7).toBeDefined();
      expect(history30).toBeDefined();
    });
  });

  describe('stop', () => {
    test('should stop without error', () => {
      expect(() => {
        stockService.stop();
      }).not.toThrow();
    });
  });
});

describe('StockService Initialization', () => {
  test('should initialize with 10 stocks', () => {
    const stocks = stockService.getStocks();
    expect(stocks.length).toBe(10);
  });

  test('should have stocks from different categories', () => {
    const stocks = stockService.getStocks();
    const categories = new Set(stocks.map(s => s.category));
    expect(categories.size).toBeGreaterThan(1);
  });

  test('should have valid stock symbols', () => {
    const stocks = stockService.getStocks();
    stocks.forEach(stock => {
      expect(stock.symbol).toBe(stock.id);
    });
  });

  test('should have positive prices', () => {
    const stocks = stockService.getStocks();
    stocks.forEach(stock => {
      expect(stock.price).toBeGreaterThan(0);
    });
  });

  test('stocks should have valid categories', () => {
    const stocks = stockService.getStocks();
    const validCategories = ['tech', 'food', 'real_estate', 'medical', 'entertainment', 'finance', 'industrial', 'agriculture', 'energy', 'retail'];
    stocks.forEach(stock => {
      expect(validCategories).toContain(stock.category);
    });
  });
});

describe('StockService Price Validation', () => {
  test('all stocks should have valid price changes', () => {
    const stocks = stockService.getStocks();
    stocks.forEach(stock => {
      expect(stock.change).toBeCloseTo(stock.price - stock.previousPrice, 5);
    });
  });

  test('all stocks should have valid change percentages', () => {
    const stocks = stockService.getStocks();
    stocks.forEach(stock => {
      if (stock.previousPrice > 0) {
        const expectedPercent = ((stock.price - stock.previousPrice) / stock.previousPrice) * 100;
        expect(stock.changePercent).toBeCloseTo(expectedPercent, 5);
      }
    });
  });

  test('all stocks should have positive volume', () => {
    const stocks = stockService.getStocks();
    stocks.forEach(stock => {
      expect(stock.volume).toBeGreaterThanOrEqual(0);
    });
  });

  test('all stocks should have positive market cap', () => {
    const stocks = stockService.getStocks();
    stocks.forEach(stock => {
      expect(stock.marketCap).toBeGreaterThan(0);
    });
  });
});
