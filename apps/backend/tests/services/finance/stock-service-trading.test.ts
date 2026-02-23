import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

import { stockService } from '../../../src/services/finance/stock-service';

const TEST_AGENT_ID = 'stock-test-agent';
const TEST_AGENT_FILE = path.join(__dirname, '..', '..', '..', 'data', 'agents', `${TEST_AGENT_ID}.json`);

const createTestAgent = (balance = 1000) => {
  const testAgent = {
    id: TEST_AGENT_ID,
    name: 'Stock Test Agent',
    balance,
    location: 'town_square',
    inventory: { items: {} },
    createdAt: Date.now()
  };
  fs.writeFileSync(TEST_AGENT_FILE, JSON.stringify(testAgent, null, 2));
};

describe('StockService Trading', () => {
  beforeEach(() => {
    stockService.stop();
    createTestAgent(1000);
  });

  afterEach(() => {
    if (fs.existsSync(TEST_AGENT_FILE)) {
      fs.unlinkSync(TEST_AGENT_FILE);
    }
  });

  describe('buyStock', () => {
    test('should buy stock successfully', () => {
      createTestAgent(1000);
      const initialAgent = JSON.parse(fs.readFileSync(TEST_AGENT_FILE, 'utf-8'));
      const initialBalance = initialAgent.balance;

      const holding = stockService.buyStock(TEST_AGENT_ID, 'TECH', 5);

      expect(holding).toBeDefined();
      expect(holding.stockId).toBe('TECH');
      expect(holding.quantity).toBe(5);

      const updatedAgent = JSON.parse(fs.readFileSync(TEST_AGENT_FILE, 'utf-8'));
      const costPerShare = holding.averageCost;
      expect(updatedAgent.balance).toBe(initialBalance - costPerShare * 5);
    });

    test('should throw error for non-existent stock', () => {
      createTestAgent(1000);
      expect(() => {
        stockService.buyStock(TEST_AGENT_ID, 'NONEXISTENT', 5);
      }).toThrow();
    });

    test('should throw error when investment exceeds 50% of balance', () => {
      createTestAgent(1000);
      expect(() => {
        stockService.buyStock(TEST_AGENT_ID, 'TECH', 100);
      }).toThrow();
    });

    test('should add to existing holding', () => {
      const holding = stockService.buyStock(TEST_AGENT_ID, 'FOOD', 1);
      expect(holding.quantity).toBeGreaterThan(0);
      expect(holding.stockId).toBe('FOOD');
    });

    test('should reject non-positive quantity', () => {
      createTestAgent(1000);
      expect(() => stockService.buyStock(TEST_AGENT_ID, 'TECH', 0)).toThrow('quantity must be a positive integer');
      expect(() => stockService.buyStock(TEST_AGENT_ID, 'TECH', -1)).toThrow('quantity must be a positive integer');
    });
  });

  describe('sellStock', () => {
    test('should sell stock successfully', () => {
      createTestAgent(2000);
      stockService.buyStock(TEST_AGENT_ID, 'MEDI', 5);
      const initialAgent = JSON.parse(fs.readFileSync(TEST_AGENT_FILE, 'utf-8'));
      const initialBalance = initialAgent.balance;
      const stock = stockService.getStock('MEDI');

      const profit = stockService.sellStock(TEST_AGENT_ID, 'MEDI', 3);

      const updatedAgent = JSON.parse(fs.readFileSync(TEST_AGENT_FILE, 'utf-8'));
      expect(updatedAgent.balance).toBe(initialBalance + (stock!.price * 3));
      expect(typeof profit).toBe('number');
    });

    test('should throw error for non-existent stock', () => {
      createTestAgent(2000);
      expect(() => {
        stockService.sellStock(TEST_AGENT_ID, 'NONEXISTENT', 5);
      }).toThrow();
    });

    test('should throw error for insufficient shares', () => {
      createTestAgent(2000);
      expect(() => {
        stockService.sellStock(TEST_AGENT_ID, 'TECH', 1000);
      }).toThrow();
    });

    test('should remove holding when all shares sold', () => {
      createTestAgent(2000);
      stockService.buyStock(TEST_AGENT_ID, 'ENERGY', 3);
      stockService.sellStock(TEST_AGENT_ID, 'ENERGY', 3);

      const portfolio = stockService.getPortfolio(TEST_AGENT_ID);
      const energyHolding = portfolio.holdings.find(h => h.stockId === 'ENERGY');
      expect(energyHolding).toBeUndefined();
    });

    test('should reject non-positive quantity', () => {
      createTestAgent(2000);
      stockService.buyStock(TEST_AGENT_ID, 'ENERGY', 3);
      expect(() => stockService.sellStock(TEST_AGENT_ID, 'ENERGY', 0)).toThrow('quantity must be a positive integer');
      expect(() => stockService.sellStock(TEST_AGENT_ID, 'ENERGY', -2)).toThrow('quantity must be a positive integer');
    });
  });

  describe('getPortfolio', () => {
    test('should return portfolio with holdings', () => {
      createTestAgent(3000);
      stockService.buyStock(TEST_AGENT_ID, 'RETAIL', 3);
      stockService.buyStock(TEST_AGENT_ID, 'BANK', 2);

      const portfolio = stockService.getPortfolio(TEST_AGENT_ID);

      expect(portfolio).toBeDefined();
      expect(portfolio.agentId).toBe(TEST_AGENT_ID);
      expect(portfolio.holdings.length).toBeGreaterThan(0);
      expect(portfolio.totalValue).toBeGreaterThan(0);
    });

    test('should return empty portfolio for agent without stocks', () => {
      const portfolio = stockService.getPortfolio('non-existent-agent-xyz');

      expect(portfolio).toBeDefined();
      expect(portfolio.holdings).toEqual([]);
      expect(portfolio.totalValue).toBe(0);
      expect(portfolio.profitLoss).toBe(0);
    });

    test('should include stock names in holdings', () => {
      createTestAgent(1000);
      stockService.buyStock(TEST_AGENT_ID, 'TECH', 3);
      const portfolio = stockService.getPortfolio(TEST_AGENT_ID);

      portfolio.holdings.forEach(holding => {
        expect(holding.stockName).toBeDefined();
        expect(holding.currentPrice).toBeGreaterThan(0);
      });
    });
  });
});
