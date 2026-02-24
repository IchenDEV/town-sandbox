import { describe, it, expect, beforeEach } from 'bun:test';
import { OrderBook } from '../../../src/services/finance/order-book';

describe('OrderBook', () => {
  let book: OrderBook;

  beforeEach(() => {
    book = new OrderBook('TECH');
  });

  it('should add bid order to queue', () => {
    book.addBid('agent1', 100, 10);
    const bids = book.getBids();
    expect(bids.length).toBe(1);
    expect(bids[0].price).toBe(100);
    expect(bids[0].remaining).toBe(10);
  });

  it('should add ask order to queue', () => {
    book.addAsk('agent2', 95, 5);
    const asks = book.getAsks();
    expect(asks.length).toBe(1);
    expect(asks[0].price).toBe(95);
  });

  it('should sort bids by price descending', () => {
    book.addBid('agent1', 90, 5);
    book.addBid('agent2', 100, 5);
    book.addBid('agent3', 95, 5);
    const bids = book.getBids();
    expect(bids[0].price).toBe(100);
    expect(bids[1].price).toBe(95);
    expect(bids[2].price).toBe(90);
  });

  it('should sort asks by price ascending', () => {
    book.addAsk('agent1', 100, 5);
    book.addAsk('agent2', 90, 5);
    book.addAsk('agent3', 95, 5);
    const asks = book.getAsks();
    expect(asks[0].price).toBe(90);
    expect(asks[1].price).toBe(95);
    expect(asks[2].price).toBe(100);
  });

  it('should match bid when price >= ask', () => {
    book.addAsk('agent2', 95, 5);  // 卖一价 95
    book.addBid('agent1', 100, 3); // 买一价 100 >= 95，应该成交

    const matches = book.getMatches();
    expect(matches.length).toBe(1);
    // 成交价 = (100 + 95) / 2 = 97.5
    expect(matches[0].price).toBe(97.5);
    expect(matches[0].quantity).toBe(3);
    expect(matches[0].buyerId).toBe('agent1');
    expect(matches[0].sellerId).toBe('agent2');
  });

  it('should not match when bid < ask', () => {
    book.addAsk('agent2', 105, 5);  // 卖一价 105
    book.addBid('agent1', 100, 3);  // 买一价 100 < 105，不能成交

    const matches = book.getMatches();
    expect(matches.length).toBe(0);
  });

  it('should partially fill orders', () => {
    book.addAsk('agent2', 95, 10); // 卖 10 个
    book.addBid('agent1', 100, 5); // 买 5 个

    const matches = book.getMatches();
    expect(matches.length).toBe(1);
    expect(matches[0].quantity).toBe(5);

    // 卖单还剩 5 个
    const asks = book.getAsks();
    expect(asks.length).toBe(1);
    expect(asks[0].remaining).toBe(5);
  });

  it('should handle market order', () => {
    book.addAsk('agent2', 95, 10);

    // 市价买单：按最低卖价成交
    const trade = book.executeMarketOrder('agent1', 'bid', 5);
    expect(trade).not.toBeNull();
    expect(trade!.price).toBe(95);
    expect(trade!.quantity).toBe(5);
  });
});
