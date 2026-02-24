import { router, publicProcedure } from '../init';
import { getStockInput } from '@town-sandbox/api-types';
import { TRPCError } from '@trpc/server';
import { stockService } from '../../services/finance/stock-service';
import { centralBankService } from '../../services/economy/central-bank';
import { governmentService } from '../../services/economy/government';

export const economyRouter = router({
  getStocks: publicProcedure.query(async () => {
    return stockService.getStocks();
  }),

  getStock: publicProcedure
    .input(getStockInput)
    .query(async ({ input }) => {
      const stock = await stockService.getStock(input.id);
      if (!stock) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Stock not found' });
      }
      return stock;
    }),

  // Central Bank Info
  getCentralBank: publicProcedure.query(async () => {
    const state = centralBankService.getState();
    return {
      interestRate: state.interestRate,
      interestRatePercent: (state.interestRate * 100).toFixed(1) + '%',
      targetInflation: state.targetInflation,
      targetInflationPercent: (state.targetInflation * 100).toFixed(1) + '%',
      currentInflation: state.currentInflation,
      currentInflationPercent: state.currentInflation !== 0
        ? (state.currentInflation * 100).toFixed(1) + '%'
        : 'N/A',
      unemploymentRate: state.unemploymentRate,
      unemploymentRatePercent: (state.unemploymentRate * 100).toFixed(1) + '%',
    };
  }),

  // Government Info
  getGovernment: publicProcedure.query(async () => {
    const state = governmentService.getState();
    const multiplier = governmentService.calculateMultiplier();
    return {
      taxRate: state.taxRate,
      taxRatePercent: (state.taxRate * 100).toFixed(1) + '%',
      spending: state.spending,
      spendingPerCycle: state.spendingPerCycle,
      taxRevenue: state.taxRevenue,
      totalInjected: state.totalInjected,
      spendingMultiplier: multiplier.toFixed(2) + 'x',
    };
  }),
});
