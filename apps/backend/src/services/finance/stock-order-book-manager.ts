import { OrderBook, type Trade } from './order-book';
import { logger } from '../../utils/logger';

/**
 * 股票订单簿管理器
 * 为每只股票维护一个订单簿，处理限价单撮合
 */
export class StockOrderBookManager {
  private orderBooks: Map<string, OrderBook> = new Map();
  private stockPrices: Map<string, number> = new Map();

  /**
   * 获取或创建股票的订单簿
   */
  getOrCreateBook(stockId: string): OrderBook {
    let book = this.orderBooks.get(stockId);
    if (!book) {
      book = new OrderBook(stockId);
      this.orderBooks.set(stockId, book);
    }
    return book;
  }

  /**
   * 设置股票市价（用于市价单成交）
   */
  setMarketPrice(stockId: string, price: number): void {
    this.stockPrices.set(stockId, price);
  }

  /**
   * 获取股票市价
   */
  getMarketPrice(stockId: string): number | null {
    return this.stockPrices.get(stockId) ?? null;
  }

  /**
   * 买入限价单
   * 返回成交记录（如果有）
   */
  placeBid(agentId: string, stockId: string, price: number, quantity: number): Trade[] {
    const book = this.getOrCreateBook(stockId);
    book.addBid(agentId, price, quantity);
    const matches = book.getMatches();

    if (matches.length > 0) {
      logger.info(`OrderBook ${stockId}: ${matches.length} trades executed for bid @ ${price}`);
    }

    return matches;
  }

  /**
   * 卖出限价单
   * 返回成交记录（如果有）
   */
  placeAsk(agentId: string, stockId: string, price: number, quantity: number): Trade[] {
    const book = this.getOrCreateBook(stockId);
    book.addAsk(agentId, price, quantity);
    const matches = book.getMatches();

    if (matches.length > 0) {
      logger.info(`OrderBook ${stockId}: ${matches.length} trades executed for ask @ ${price}`);
    }

    return matches;
  }

  /**
   * 市价买入
   * 按最优卖价立即成交
   */
  marketBuy(agentId: string, stockId: string, quantity: number): Trade | null {
    const book = this.getOrCreateBook(stockId);
    const trade = book.executeMarketOrder(agentId, 'bid', quantity);

    if (trade) {
      logger.info(`OrderBook ${stockId}: market buy ${quantity} @ ${trade.price}`);
    }

    return trade;
  }

  /**
   * 市价卖出
   * 按最优买价立即成交
   */
  marketSell(agentId: string, stockId: string, quantity: number): Trade | null {
    const book = this.getOrCreateBook(stockId);
    const trade = book.executeMarketOrder(agentId, 'ask', quantity);

    if (trade) {
      logger.info(`OrderBook ${stockId}: market sell ${quantity} @ ${trade.price}`);
    }

    return trade;
  }

  /**
   * 获取订单簿深度
   */
  getDepth(stockId: string, levels: number = 5) {
    const book = this.orderBooks.get(stockId);
    if (!book) {
      return { bids: [], asks: [] };
    }
    return book.getDepth(levels);
  }

  /**
   * 获取所有订单簿统计
   */
  getStats(): { stockId: string; bids: number; asks: number; midPrice: number | null }[] {
    const stats: { stockId: string; bids: number; asks: number; midPrice: number | null }[] = [];

    for (const [stockId, book] of this.orderBooks) {
      const bids = book.getBids().length;
      const asks = book.getAsks().length;
      const midPrice = book.getMidPrice();

      stats.push({ stockId, bids, asks, midPrice });
    }

    return stats;
  }
}

export const stockOrderBookManager = new StockOrderBookManager();
