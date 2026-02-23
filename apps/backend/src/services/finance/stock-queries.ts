import { Stock, StockPortfolio } from '../../types';
import { runInTransaction, getAgentStocks as dbGetAgentStocks } from '../database';

export interface StockQueryContext {
  ensureReady: () => Promise<void>;
  toStock: (row: any) => Stock;
  historyByStock: Map<string, Array<{ timestamp: number; price: number }>>;
}

export async function getStocks(ctx: StockQueryContext): Promise<Stock[]> {
  await ctx.ensureReady();
  const rows = await runInTransaction(async (tx) => tx`
    SELECT id, name, symbol, price, change_percent, volume, market_cap, sector
    FROM stocks
    ORDER BY id ASC
  `);
  return rows.map((row: any) => ctx.toStock(row));
}

export async function getStock(ctx: StockQueryContext, stockId: string): Promise<Stock | null> {
  await ctx.ensureReady();
  const rows = await runInTransaction(async (tx) => tx`
    SELECT id, name, symbol, price, change_percent, volume, market_cap, sector
    FROM stocks
    WHERE id = ${stockId}
    LIMIT 1
  `);

  if (!rows.length) {
    return null;
  }

  return ctx.toStock(rows[0]);
}

export async function getPortfolio(ctx: StockQueryContext, agentId: string): Promise<StockPortfolio> {
  await ctx.ensureReady();
  const [holdings, stocks] = await Promise.all([
    dbGetAgentStocks(agentId),
    getStocks(ctx),
  ]);

  const stockById = new Map(stocks.map((s) => [s.id, s]));

  let totalValue = 0;
  let totalCost = 0;

  const mapped = holdings.map((h) => {
    const stock = stockById.get(h.stockId);
    const currentPrice = stock?.price || Number.parseFloat(h.averagePrice ?? '0');
    const quantity = h.shares ?? 0;
    const averageCost = Number.parseFloat(h.averagePrice ?? '0');
    const currentValue = currentPrice * quantity;
    totalValue += currentValue;
    totalCost += averageCost * quantity;

    return {
      stockId: h.stockId,
      stockName: stock?.name || h.stockId,
      quantity,
      averageCost,
      currentPrice,
      currentValue,
    };
  });

  return {
    agentId,
    holdings: mapped,
    totalValue,
    profitLoss: totalValue - totalCost,
  };
}

export function getStockHistory(
  ctx: StockQueryContext,
  stockId: string,
  days: number = 7
): { timestamp: number; price: number }[] {
  const history = ctx.historyByStock.get(stockId) || [];
  return history.slice(-days * 24 * 2);
}
