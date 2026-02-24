import { StockHolding } from '../../types';
import { logger } from '../../utils/logger';
import { runInTransaction } from '../database';
import { parseNumber, assertPositiveInt, calculateBuyPriceImpact } from './stock-helpers';
import type { StockMutationContext } from './stock-mutation-context';

const STOCK_TRANSACTION_TAX_RATE = 0.01; // 股票交易税 1%

export async function buyStock(
  ctx: StockMutationContext,
  agentId: string,
  stockId: string,
  quantity: number
): Promise<StockHolding> {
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
    const entryPrice = parseNumber(stock.price, 'stock price');

    // 计算含税成本
    const subtotal = entryPrice * quantity;
    const tax = Math.floor(subtotal * STOCK_TRANSACTION_TAX_RATE);
    const totalCost = subtotal + tax;

    if (!Number.isFinite(totalCost) || totalCost <= 0) {
      throw new Error('Invalid order cost');
    }

    const agentRows = await tx`SELECT balance FROM agents WHERE id = ${agentId} FOR UPDATE`;
    if (!agentRows.length) {
      throw new Error('Agent not found');
    }

    const balance = parseNumber(agentRows[0].balance, 'balance');
    const maxInvestment = balance * 0.5;
    if (totalCost > maxInvestment) {
      throw new Error(`单笔投资不能超过余额的50% (${maxInvestment}金币)`);
    }
    if (balance < totalCost) {
      throw new Error('Insufficient funds');
    }

    // 扣除余额（含税）
    await tx`UPDATE agents SET balance = ${balance - totalCost}, updated_at = NOW() WHERE id = ${agentId}`;

    const holdingRows = await tx`
      SELECT shares, average_price
      FROM agent_stocks
      WHERE agent_id = ${agentId} AND stock_id = ${stockId}
      FOR UPDATE
    `;

    let newShares = quantity;
    let averageCost = entryPrice;

    if (holdingRows.length) {
      const oldShares = Number(holdingRows[0].shares);
      const oldAverage = parseNumber(holdingRows[0].average_price, 'average_price');
      newShares = oldShares + quantity;
      averageCost = (oldAverage * oldShares + entryPrice * quantity) / newShares;

      await tx`
        UPDATE agent_stocks
        SET shares = ${newShares}, average_price = ${averageCost}
        WHERE agent_id = ${agentId} AND stock_id = ${stockId}
      `;
    } else {
      await tx`
        INSERT INTO agent_stocks (agent_id, stock_id, shares, average_price)
        VALUES (${agentId}, ${stockId}, ${quantity}, ${averageCost})
      `;
    }

    const nextPrice = calculateBuyPriceImpact(entryPrice, quantity);
    const changePercent = ((nextPrice - entryPrice) / entryPrice) * 100;
    const nextVolume = Number(stock.volume || 0) + quantity;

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

    logger.info(`Agent ${agentId} bought ${quantity} shares of ${stockId} at ${entryPrice}, price now ${nextPrice} (tax: ${tax})`);
    return {
      stockId,
      quantity: newShares,
      averageCost,
      currentValue: newShares * nextPrice,
    };
  });
}
