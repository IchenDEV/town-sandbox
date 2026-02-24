import { logger } from '../../utils/logger';
import { runInTransaction } from '../database';
import { parseNumber, assertPositiveInt, calculateSellPriceImpact } from './stock-helpers';
import type { StockMutationContext } from './stock-mutation-context';

const STOCK_TRANSACTION_TAX_RATE = 0.01; // 股票交易税 1%

export async function sellStock(
  ctx: StockMutationContext,
  agentId: string,
  stockId: string,
  quantity: number
): Promise<number> {
  await ctx.ensureReady();
  assertPositiveInt(quantity, 'quantity');

  return runInTransaction(async (tx) => {
    const stockRows = await tx`
      SELECT id, price, volume, change_percent
      FROM stocks
      WHERE id = ${stockId}
      FOR UPDATE
    `;
    if (!stockRows.length) {
      throw new Error(`Stock ${stockId} not found`);
    }

    const stock = stockRows[0];
    const salePrice = parseNumber(stock.price, 'stock price');

    const agentRows = await tx`SELECT balance FROM agents WHERE id = ${agentId} FOR UPDATE`;
    if (!agentRows.length) {
      throw new Error('Agent not found');
    }

    const holdingRows = await tx`
      SELECT shares, average_price
      FROM agent_stocks
      WHERE agent_id = ${agentId} AND stock_id = ${stockId}
      FOR UPDATE
    `;

    if (!holdingRows.length) {
      throw new Error('Insufficient shares');
    }

    const shares = Number(holdingRows[0].shares);
    if (shares < quantity) {
      throw new Error('Insufficient shares');
    }

    const averageCost = parseNumber(holdingRows[0].average_price, 'average_price');
    const subtotal = salePrice * quantity;
    const tax = Math.floor(subtotal * STOCK_TRANSACTION_TAX_RATE);
    const saleValue = subtotal - tax; // 卖出获得 = 售价 - 税
    const costBasis = averageCost * quantity;
    const profit = saleValue - costBasis;

    const balance = parseNumber(agentRows[0].balance, 'balance');
    // 卖出获得（含税后）
    await tx`UPDATE agents SET balance = ${balance + saleValue}, updated_at = NOW() WHERE id = ${agentId}`;

    const remaining = shares - quantity;
    if (remaining <= 0) {
      await tx`DELETE FROM agent_stocks WHERE agent_id = ${agentId} AND stock_id = ${stockId}`;
    } else {
      await tx`
        UPDATE agent_stocks
        SET shares = ${remaining}
        WHERE agent_id = ${agentId} AND stock_id = ${stockId}
      `;
    }

    const nextPrice = calculateSellPriceImpact(salePrice, quantity);
    const changePercent = ((nextPrice - salePrice) / salePrice) * 100;
    const nextVolume = Math.max(0, Number(stock.volume || 0) + quantity);

    await tx`
      UPDATE stocks
      SET
        price = ${nextPrice},
        change_percent = ${changePercent},
        volume = ${nextVolume},
        updated_at = NOW()
      WHERE id = ${stockId}
    `;

    ctx.appendHistory(stockId, nextPrice);

    logger.info(`Agent ${agentId} sold ${quantity} shares of ${stockId} at ${salePrice}, price now ${nextPrice}, profit: ${profit} (tax: ${tax})`);
    return profit;
  });
}
