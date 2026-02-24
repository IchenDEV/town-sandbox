export interface Order {
  id: string;
  agentId: string;
  stockId: string;
  type: 'bid' | 'ask';
  price: number;
  quantity: number;
  remaining: number;
  createdAt: number;
}

export interface Trade {
  bidOrderId: string;
  askOrderId: string;
  price: number;
  quantity: number;
  buyerId: string;
  sellerId: string;
}

/**
 * 订单簿服务 - 实现限价订单撮合
 * 基于真实金融市场的订单匹配机制
 */
export class OrderBook {
  private bids: Order[] = [];
  private asks: Order[] = [];
  private readonly stockId: string;
  private orderIdCounter = 0;

  constructor(stockId: string) {
    this.stockId = stockId;
  }

  /**
   * 添加买单 - 愿意买入的最高价
   * 价格从高到低排序
   */
  addBid(agentId: string, price: number, quantity: number): Order {
    const order: Order = {
      id: `${this.stockId}-bid-${++this.orderIdCounter}`,
      agentId,
      stockId: this.stockId,
      type: 'bid',
      price,
      quantity,
      remaining: quantity,
      createdAt: Date.now()
    };
    this.bids.push(order);
    this.bids.sort((a, b) => b.price - a.price); // 买单价格从高到低
    return order;
  }

  /**
   * 添加卖单 - 愿意卖出的最低价
   * 价格从低到高排序
   */
  addAsk(agentId: string, price: number, quantity: number): Order {
    const order: Order = {
      id: `${this.stockId}-ask-${++this.orderIdCounter}`,
      agentId,
      stockId: this.stockId,
      type: 'ask',
      price,
      quantity,
      remaining: quantity,
      createdAt: Date.now()
    };
    this.asks.push(order);
    this.asks.sort((a, b) => a.price - b.price); // 卖单价格从低到高
    return order;
  }

  getBids(): Order[] {
    return [...this.bids];
  }

  getAsks(): Order[] {
    return [...this.asks];
  }

  /**
   * 获取最优买卖价
   */
  getBestBid(): number | null {
    return this.bids.length > 0 ? this.bids[0].price : null;
  }

  getBestAsk(): number | null {
    return this.asks.length > 0 ? this.asks[0].price : null;
  }

  /**
   * 获取当前市场价格（买一和卖一的中间价）
   */
  getMidPrice(): number | null {
    const bestBid = this.getBestBid();
    const bestAsk = this.getBestAsk();
    if (bestBid === null || bestAsk === null) return null;
    return (bestBid + bestAsk) / 2;
  }

  /**
   * 执行订单撮合
   * 当买一价 >= 卖一价时成交
   * 成交价 = (买方出价 + 卖方出价) / 2
   */
  getMatches(): Trade[] {
    const trades: Trade[] = [];

    while (this.bids.length > 0 && this.asks.length > 0) {
      const bid = this.bids[0];
      const ask = this.asks[0];

      if (bid.price < ask.price) {
        break; // 买一价 < 卖一价，无法成交
      }

      const tradeQty = Math.min(bid.remaining, ask.remaining);
      const tradePrice = (bid.price + ask.price) / 2;

      trades.push({
        bidOrderId: bid.id,
        askOrderId: ask.id,
        price: tradePrice,
        quantity: tradeQty,
        buyerId: bid.agentId,
        sellerId: ask.agentId
      });

      bid.remaining -= tradeQty;
      ask.remaining -= tradeQty;

      if (bid.remaining <= 0) {
        this.bids.shift();
      }
      if (ask.remaining <= 0) {
        this.asks.shift();
      }
    }

    return trades;
  }

  /**
   * 市价单执行 - 按最优价格立即成交
   */
  executeMarketOrder(agentId: string, type: 'bid' | 'ask', quantity: number): Trade | null {
    if (type === 'bid' && this.asks.length > 0) {
      // 买市价单：按最低卖价成交
      const ask = this.asks[0];
      const tradeQty = Math.min(quantity, ask.remaining);

      // 更新剩余数量
      ask.remaining -= tradeQty;
      if (ask.remaining <= 0) {
        this.asks.shift();
      }

      return {
        bidOrderId: 'market',
        askOrderId: ask.id,
        price: ask.price, // 市价买单按卖一价成交
        quantity: tradeQty,
        buyerId: agentId,
        sellerId: ask.agentId
      };
    }

    if (type === 'ask' && this.bids.length > 0) {
      // 卖市价单：按最高买价成交
      const bid = this.bids[0];
      const tradeQty = Math.min(quantity, bid.remaining);

      // 更新剩余数量
      bid.remaining -= tradeQty;
      if (bid.remaining <= 0) {
        this.bids.shift();
      }

      return {
        bidOrderId: bid.id,
        askOrderId: 'market',
        price: bid.price, // 市价卖单按买一价成交
        quantity: tradeQty,
        buyerId: bid.agentId,
        sellerId: agentId
      };
    }

    return null; // 无法成交（没有对手单）
  }

  /**
   * 取消订单
   */
  cancelOrder(orderId: string): boolean {
    const bidIndex = this.bids.findIndex(o => o.id === orderId);
    if (bidIndex !== -1) {
      this.bids.splice(bidIndex, 1);
      return true;
    }

    const askIndex = this.asks.findIndex(o => o.id === orderId);
    if (askIndex !== -1) {
      this.asks.splice(askIndex, 1);
      return true;
    }

    return false;
  }

  /**
   * 获取订单簿深度
   */
  getDepth(levels: number = 5): { bids: Order[]; asks: Order[] } {
    return {
      bids: this.bids.slice(0, levels),
      asks: this.asks.slice(0, levels)
    };
  }
}
