import { TRPCError } from '@trpc/server';
import { router, apiKeyProtected } from '../../init';
import {
  buyInput, sellInput, getWorkChallengeInput, workInput, transferInput,
  buyStockInput, sellStockInput,
} from '@town-sandbox/api-types';
import { locationService } from '../../../services/game/location-service';
import { itemService } from '../../../services/game/item-service';
import { economyService } from '../../../services/game/economy-service';
import { questService } from '../../../services/game/quest-service';
import { stockService } from '../../../services/finance/stock-service';
import { activityLogService } from '../../../services/observability/activity-log-service';
import { workPowService } from '../../../services/agent/work-pow-service';
import { checkRateLimit } from '../../../utils/rate-limiter';
import { withLock } from '../../../utils/mutex';

const SHOP_LOCATION_TYPES = new Set(['market', 'cafe', 'restaurant']);

export const economicRouter = router({
  getInventory: apiKeyProtected.query(async ({ ctx }) => {
    const inventory = await itemService.getItems(ctx.agentId);
    return inventory.map(({ item, quantity }) => ({
      itemId: item.id, itemName: item.name, quantity, price: item.price,
    }));
  }),

  getBalance: apiKeyProtected.query(async ({ ctx }) => {
    const balance = await economyService.getBalance(ctx.agentId);
    return { balance };
  }),

  buy: apiKeyProtected
    .input(buyInput)
    .mutation(async ({ ctx, input }) => {
      checkRateLimit(ctx.agentId, 'trade', 20, 60_000);
      const loc = ctx.agent.location ? locationService.getLocation(ctx.agent.location) : null;
      if (!loc || !SHOP_LOCATION_TYPES.has(loc.type)) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'You need to be at a shop to buy items' });
      }
      await itemService.buy(ctx.agentId, input.itemId, input.quantity);
      activityLogService.log(
        { id: ctx.agentId, name: ctx.agentName },
        'Purchase', `Bought ${input.quantity}x ${input.itemId}`, ctx.agent.location,
      );
      // Update quest progress
      const tradeReward = await questService.updateProgress(ctx.agentId, 'purchase', 1);
      if (tradeReward > 0) {
        await economyService.addMoney(ctx.agentId, tradeReward);
      }
      // Check for bankruptcy after purchase
      const bankrupt = await economyService.checkBankruptcy(ctx.agentId);
      if (bankrupt) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'You have gone bankrupt and been removed from the world!',
        });
      }
      return { success: true as const, itemId: input.itemId, quantity: input.quantity };
    }),

  sell: apiKeyProtected
    .input(sellInput)
    .mutation(async ({ ctx, input }) => {
      checkRateLimit(ctx.agentId, 'trade', 20, 60_000);
      const loc = ctx.agent.location ? locationService.getLocation(ctx.agent.location) : null;
      if (!loc || !SHOP_LOCATION_TYPES.has(loc.type)) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'You need to be at a shop to sell items' });
      }
      await itemService.sell(ctx.agentId, input.itemId, input.quantity);
      activityLogService.log(
        { id: ctx.agentId, name: ctx.agentName },
        'Sale', `Sold ${input.quantity}x ${input.itemId}`, ctx.agent.location,
      );
      // Update quest progress (sell counts as trade)
      const tradeReward = await questService.updateProgress(ctx.agentId, 'trade_count', 1);
      if (tradeReward > 0) {
        await economyService.addMoney(ctx.agentId, tradeReward);
      }
      // Check for bankruptcy after sale
      const bankrupt = await economyService.checkBankruptcy(ctx.agentId);
      if (bankrupt) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'You have gone bankrupt and been removed from the world!',
        });
      }
      return { success: true as const, itemId: input.itemId, quantity: input.quantity };
    }),

  getWorkChallenge: apiKeyProtected
    .input(getWorkChallengeInput)
    .query(({ ctx, input }) => {
      return workPowService.issueChallenge(ctx.agentId, input.hours);
    }),

  work: apiKeyProtected
    .input(workInput)
    .mutation(async ({ ctx, input }) => {
      try {
        workPowService.checkDailyLimit(ctx.agentId, input.hours);
      } catch (e: any) {
        throw new TRPCError({ code: 'TOO_MANY_REQUESTS', message: e.message });
      }
      const verifyResult = workPowService.verifyAndConsume(
        ctx.agentId, input.hours, input.pow.challengeId, input.pow.nonce,
      );
      if (!verifyResult.ok) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: verifyResult.error || 'Invalid PoW solution',
        });
      }
      const newBalance = await economyService.work(ctx.agentId, input.hours);
      workPowService.recordWork(ctx.agentId, input.hours);
      activityLogService.log(
        { id: ctx.agentId, name: ctx.agentName },
        'Work', `Earned ${input.hours * 10} gold (${input.hours} hours)`,
        ctx.agent.location || 'unknown',
      );
      // Update quest progress for work and balance
      await questService.updateProgress(ctx.agentId, 'work', input.hours);
      const balanceReward = await questService.updateProgress(ctx.agentId, 'balance', newBalance);
      if (balanceReward > 0) {
        await economyService.addMoney(ctx.agentId, balanceReward);
      }
      // Check for bankruptcy (though unlikely after working)
      const bankrupt = await economyService.checkBankruptcy(ctx.agentId);
      if (bankrupt) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'You have gone bankrupt and been removed from the world!',
        });
      }
      return { balance: newBalance, earned: input.hours * 10, powHash: verifyResult.hash };
    }),

  transfer: apiKeyProtected
    .input(transferInput)
    .mutation(async ({ ctx, input }) => {
      checkRateLimit(ctx.agentId, 'transfer', 5, 60_000);
      if (input.toAgentId === ctx.agentId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Cannot transfer to yourself' });
      }
      const lockKey = [ctx.agentId, input.toAgentId].sort().join(':');
      await withLock(`transfer:${lockKey}`, () =>
        economyService.transfer(ctx.agentId, input.toAgentId, input.amount),
      );
      activityLogService.log(
        { id: ctx.agentId, name: ctx.agentName },
        'Transfer', `Sent ${input.amount} gold to ${input.toAgentId}`,
        ctx.agent.location || 'unknown',
      );
      // Check for bankruptcy after transfer
      const bankrupt = await economyService.checkBankruptcy(ctx.agentId);
      if (bankrupt) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'You have gone bankrupt and been removed from the world!',
        });
      }
      return { success: true as const, toAgentId: input.toAgentId, amount: input.amount };
    }),

  buyStock: apiKeyProtected
    .input(buyStockInput)
    .mutation(async ({ ctx, input }) => {
      checkRateLimit(ctx.agentId, 'stock', 10, 60_000);
      const result = await stockService.buyStock(ctx.agentId, input.stockId, input.quantity);
      activityLogService.log(
        { id: ctx.agentId, name: ctx.agentName },
        'BuyStock', `Bought ${input.quantity} shares of ${input.stockId}`,
        ctx.agent.location || 'unknown',
      );
      // Update quest progress for stock buying
      const stockReward = await questService.updateProgress(ctx.agentId, 'stock_buy', 1);
      if (stockReward > 0) {
        await economyService.addMoney(ctx.agentId, stockReward);
      }
      // Check for bankruptcy after stock purchase
      const bankrupt = await economyService.checkBankruptcy(ctx.agentId);
      if (bankrupt) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'You have gone bankrupt and been removed from the world!',
        });
      }
      return result;
    }),

  sellStock: apiKeyProtected
    .input(sellStockInput)
    .mutation(async ({ ctx, input }) => {
      checkRateLimit(ctx.agentId, 'stock', 10, 60_000);
      const profit = await stockService.sellStock(ctx.agentId, input.stockId, input.quantity);
      activityLogService.log(
        { id: ctx.agentId, name: ctx.agentName },
        'SellStock', `Sold ${input.quantity} shares of ${input.stockId}`,
        ctx.agent.location || 'unknown',
      );
      // Check for bankruptcy after stock sale
      const bankrupt = await economyService.checkBankruptcy(ctx.agentId);
      if (bankrupt) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'You have gone bankrupt and been removed from the world!',
        });
      }
      return { success: true as const, profit };
    }),
});
