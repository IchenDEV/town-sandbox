export interface StockMutationContext {
  ensureReady: () => Promise<void>;
  appendHistory: (stockId: string, price: number) => void;
}
