import { logger } from '../../utils/logger';
import { runInTransaction } from '../database';
import { INITIAL_STOCKS, STOCK_VOLATILITY, parseNumber } from './stock-helpers';

export interface StockPriceUpdateContext {
  historyByStock: Map<string, Array<{ timestamp: number; price: number }>>;
  appendHistory: (stockId: string, price: number, persist?: boolean) => void;
}

export async function initializeStocks(ctx: StockPriceUpdateContext): Promise<void> {
  await runInTransaction(async (tx) => {
    for (const stock of INITIAL_STOCKS) {
      await tx`
        INSERT INTO stocks (id, name, symbol, price, change_percent, volume, market_cap, sector, updated_at)
        VALUES (
          ${stock.id},
          ${stock.name},
          ${stock.symbol},
          ${stock.price},
          ${stock.changePercent},
          ${stock.volume},
          ${stock.marketCap},
          ${stock.category},
          NOW()
        )
        ON CONFLICT (id) DO NOTHING
      `;
    }

    const rows = await tx`SELECT id, price FROM stocks`;
    for (const row of rows) {
      const historyRows = await tx`
        SELECT price, recorded_at
        FROM stock_price_history
        WHERE stock_id = ${row.id}
        ORDER BY recorded_at DESC
        LIMIT 100
      `;

      if (historyRows.length > 0) {
        const history = historyRows.reverse().map((h: any) => ({
          timestamp: new Date(h.recorded_at).getTime(),
          price: parseNumber(h.price, 'history price'),
        }));
        ctx.historyByStock.set(row.id, history);
      } else {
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

      ctx.appendHistory(row.id, nextPrice);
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
