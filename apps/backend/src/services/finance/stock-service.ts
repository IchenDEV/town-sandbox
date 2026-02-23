import { Stock } from '../../types';
import { logger } from '../../utils/logger';
import { runInTransaction } from '../database';
import { INITIAL_STOCKS, createToStock } from './stock-helpers';
import * as stockQueries from './stock-queries';
import * as stockMutations from './stock-mutations';
import * as stockPriceUpdate from './stock-price-update';

class StockService {
  private updateInterval: NodeJS.Timeout | null = null;
  private readonly historyByStock = new Map<string, Array<{ timestamp: number; price: number }>>();
  private readonly ready: Promise<void>;
  private updating = false;
  private toStock: (row: any) => Stock;

  constructor() {
    this.toStock = createToStock(this.historyByStock, this.appendHistory.bind(this));
    this.ready = stockPriceUpdate.initializeStocks(this.getPriceUpdateContext());
    this.startPriceUpdate();
    logger.info(`StockService initialized with ${INITIAL_STOCKS.length} stocks`);
  }

  private async ensureReady(): Promise<void> {
    await this.ready;
  }

  private appendHistory(stockId: string, price: number, persist = true): void {
    const history = this.historyByStock.get(stockId) || [];
    history.push({ timestamp: Date.now(), price });
    if (history.length > 100) {
      history.shift();
    }
    this.historyByStock.set(stockId, history);

    if (persist) {
      runInTransaction(async (tx) => {
        await tx`
          INSERT INTO stock_price_history (stock_id, price, recorded_at)
          VALUES (${stockId}, ${price}, NOW())
        `;
      }).catch((err) => {
        logger.warn(`Failed to persist price history for ${stockId}:`, err);
      });
    }
  }

  private getPriceUpdateContext(): stockPriceUpdate.StockPriceUpdateContext {
    return {
      historyByStock: this.historyByStock,
      appendHistory: this.appendHistory.bind(this),
    };
  }

  private startPriceUpdate(): void {
    this.updateInterval = setInterval(() => {
      void this.updatePricesFromDb();
    }, 30000);
  }

  stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  private async updatePricesFromDb(): Promise<void> {
    if (this.updating) return;
    this.updating = true;
    try {
      await this.ensureReady();
      await stockPriceUpdate.updatePricesFromDb(this.getPriceUpdateContext());
    } catch (error) {
      logger.warn('Failed to update stock prices from database:', error);
    } finally {
      this.updating = false;
    }
  }

  private getQueryContext(): stockQueries.StockQueryContext {
    return {
      ensureReady: this.ensureReady.bind(this),
      toStock: this.toStock,
      historyByStock: this.historyByStock,
    };
  }

  private getMutationContext(): stockMutations.StockMutationContext {
    return {
      ensureReady: this.ensureReady.bind(this),
      appendHistory: (id, price) => this.appendHistory(id, price),
    };
  }

  async getStocks(): Promise<Stock[]> {
    return stockQueries.getStocks(this.getQueryContext());
  }

  async getStock(stockId: string): Promise<Stock | null> {
    return stockQueries.getStock(this.getQueryContext(), stockId);
  }

  async buyStock(agentId: string, stockId: string, quantity: number) {
    return stockMutations.buyStock(this.getMutationContext(), agentId, stockId, quantity);
  }

  async sellStock(agentId: string, stockId: string, quantity: number): Promise<number> {
    return stockMutations.sellStock(this.getMutationContext(), agentId, stockId, quantity);
  }

  async getPortfolio(agentId: string) {
    return stockQueries.getPortfolio(this.getQueryContext(), agentId);
  }

  getStockHistory(stockId: string, days: number = 7): { timestamp: number; price: number }[] {
    return stockQueries.getStockHistory(this.getQueryContext(), stockId, days);
  }
}

export const stockService = new StockService();
export { StockService };
