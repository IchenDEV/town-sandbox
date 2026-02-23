import { router, publicProcedure } from '../init';
import { getStockInput } from '@town-sandbox/api-types';
import { TRPCError } from '@trpc/server';
import { stockService } from '../../services/finance/stock-service';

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
});
