import { z } from 'zod';

export const getStockInput = z.object({
  id: z.string(),
});
