import { logger } from '../../utils/logger';
import { runInTransaction } from '../database';
import { INITIAL_STOCKS, STOCK_VOLATILITY, parseNumber } from './stock-helpers';

export interface StockPriceUpdateContext {
  historyByStock: Map<string, Array<{ timestamp: number; price: number }>>;
  appendHistory: (stockId: string, price: number, persist?: boolean) => void;
}

export async function initializeStocks(ctx: StockPriceUpdateContext): Promise<void> {
  await runInTransaction(async (tx) => {
    const stockRows = INITIAL_STOCKS.map((stock) => ({
      id: stock.id,
      name: stock.name,
      symbol: stock.symbol,
      price: stock.price,
      change_percent: stock.changePercent,
      volume: stock.volume,
      market_cap: stock.marketCap,
      sector: stock.category,
    }));

    await tx`
      INSERT INTO stocks ${tx(
        stockRows,
        'id',
        'name',
        'symbol',
        'price',
        'change_percent',
        'volume',
        'market_cap',
        'sector',
      )}
      ON CONFLICT (id) DO NOTHING
    `;

    const rows = await tx`SELECT id, price FROM stocks`;
    const historyRows = await tx`
      SELECT stock_id, price, recorded_at
      FROM (
        SELECT
          stock_id,
          price,
          recorded_at,
          ROW_NUMBER() OVER (PARTITION BY stock_id ORDER BY recorded_at DESC) as rn
        FROM stock_price_history
      ) ranked_history
      WHERE rn <= 100
      ORDER BY stock_id ASC, recorded_at ASC
    `;

    const historyByStock = new Map<string, Array<{ timestamp: number; price: number }>>();
    for (const historyRow of historyRows) {
      const stockHistory = historyByStock.get(historyRow.stock_id) || [];
      stockHistory.push({
        timestamp: new Date(historyRow.recorded_at).getTime(),
        price: parseNumber(historyRow.price, 'history price'),
      });
      historyByStock.set(historyRow.stock_id, stockHistory);
    }

    for (const [stockId, history] of historyByStock) {
      ctx.historyByStock.set(stockId, history);
    }

    for (const row of rows) {
      if (!historyByStock.has(row.id)) {
        ctx.appendHistory(row.id, parseNumber(row.price, 'stock price'), false);
      }
    }
  });
}

export async function updatePricesFromDb(ctx: StockPriceUpdateContext): Promise<void> {
  await runInTransaction(async (tx) => {
    const rows = await tx`
      SELECT id, price, volume, sector
      FROM stocks
      FOR UPDATE
    `;

    for (const row of rows) {
      const currentPrice = parseNumber(row.price, 'stock price');
      const volatility = STOCK_VOLATILITY[row.sector || ''] || 0.1;
      const percentDelta = (Math.random() - 0.5) * volatility;
      const nextPrice = Math.max(1, currentPrice * (1 + percentDelta));
      const nextChangePercent = ((nextPrice - currentPrice) / currentPrice) * 100;
      const nextVolume = Number(row.volume || 0) + Math.floor(Math.random() * 100);

      await tx`
        UPDATE stocks
        SET
          price = ${nextPrice},
          change_percent = ${nextChangePercent},
          volume = ${nextVolume},
          updated_at = NOW()
        WHERE id = ${row.id}
      `;

      ctx.appendHistory(row.id, nextPrice, false);
      await tx`
        INSERT INTO stock_price_history (stock_id, price, recorded_at)
        VALUES (${row.id}, ${nextPrice}, NOW())
      `;
    }

    await tx`
      DELETE FROM stock_price_history
      WHERE id IN (
        SELECT id FROM (
          SELECT id, ROW_NUMBER() OVER (PARTITION BY stock_id ORDER BY recorded_at DESC) as rn
          FROM stock_price_history
        ) sub
        WHERE rn > 100
      )
    `;
  });
}
