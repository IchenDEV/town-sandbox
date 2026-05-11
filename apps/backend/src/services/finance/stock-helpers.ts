import { Stock } from '../../types';

export const INITIAL_STOCKS: Stock[] = [
  { id: 'TECH', name: 'TechCorp Industries', symbol: 'TECH', price: 100, previousPrice: 100, change: 0, changePercent: 0, volume: 10000, marketCap: 1000000, category: 'tech', history: [] },
  { id: 'FOOD', name: 'Global Foods Ltd', symbol: 'FOOD', price: 50, previousPrice: 50, change: 0, changePercent: 0, volume: 8000, marketCap: 500000, category: 'food', history: [] },
  { id: 'REAL', name: 'Real Estate Holdings', symbol: 'REAL', price: 200, previousPrice: 200, change: 0, changePercent: 0, volume: 5000, marketCap: 2000000, category: 'real_estate', history: [] },
  { id: 'MEDI', name: 'MedCare Systems', symbol: 'MEDI', price: 80, previousPrice: 80, change: 0, changePercent: 0, volume: 6000, marketCap: 800000, category: 'medical', history: [] },
  { id: 'ENTW', name: 'Entertainment World', symbol: 'ENTW', price: 60, previousPrice: 60, change: 0, changePercent: 0, volume: 7000, marketCap: 600000, category: 'entertainment', history: [] },
  { id: 'BANK', name: 'Union Trust Bank', symbol: 'BANK', price: 120, previousPrice: 120, change: 0, changePercent: 0, volume: 4000, marketCap: 1200000, category: 'finance', history: [] },
  { id: 'AUTO', name: 'Motor Works Co', symbol: 'AUTO', price: 90, previousPrice: 90, change: 0, changePercent: 0, volume: 5500, marketCap: 900000, category: 'industrial', history: [] },
  { id: 'FARM', name: 'AgriBusiness Corp', symbol: 'FARM', price: 40, previousPrice: 40, change: 0, changePercent: 0, volume: 9000, marketCap: 400000, category: 'agriculture', history: [] },
  { id: 'ENERGY', name: 'Power Energy Inc', symbol: 'ENERGY', price: 70, previousPrice: 70, change: 0, changePercent: 0, volume: 6500, marketCap: 700000, category: 'energy', history: [] },
  { id: 'RETAIL', name: 'MegaRetail Group', symbol: 'RETAIL', price: 55, previousPrice: 55, change: 0, changePercent: 0, volume: 7500, marketCap: 550000, category: 'retail', history: [] },
];

export const STOCK_VOLATILITY: Record<string, number> = {
  tech: 0.15,
  food: 0.08,
  real_estate: 0.10,
  medical: 0.05,
  entertainment: 0.12,
  finance: 0.04,
  industrial: 0.09,
  agriculture: 0.07,
  energy: 0.08,
  retail: 0.05,
};

export function parseNumber(raw: unknown, name: string): number {
  const num = Number.parseFloat(String(raw));
  if (!Number.isFinite(num)) {
    throw new Error(`Invalid ${name}`);
  }
  return num;
}

export function assertPositiveInt(value: number, field: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${field} must be a positive integer`);
  }
}

export function calculateBuyPriceImpact(entryPrice: number, quantity: number): number {
  const priceImpact = 0.02;
  return Math.max(1, Math.round(entryPrice * (1 + (priceImpact * quantity) / 10)));
}

export function calculateSellPriceImpact(salePrice: number, quantity: number): number {
  const priceImpact = 0.02;
  return Math.max(1, Math.round(salePrice * (1 - (priceImpact * quantity) / 10)));
}

export interface StockRow {
  id: string;
  name: string;
  symbol: string;
  price: unknown;
  change_percent?: unknown;
  volume?: unknown;
  market_cap?: unknown;
  sector?: string | null;
}

export function createToStock(
  historyByStock: Map<string, Array<{ timestamp: number; price: number }>>,
  appendHistory: (stockId: string, price: number, persist?: boolean) => void
): (row: StockRow) => Stock {
  return (row) => {
    const price = parseNumber(row.price, 'stock price');
    const changePercent = parseNumber(row.change_percent ?? 0, 'stock change_percent');
    const previousPrice = price / (1 + changePercent / 100);
    const change = price - previousPrice;

    const existingHistory = historyByStock.get(row.id) || [];
    if (existingHistory.length === 0) {
      appendHistory(row.id, price, false);
    }

    return {
      id: row.id,
      name: row.name,
      symbol: row.symbol,
      price,
      previousPrice,
      change,
      changePercent,
      volume: Number(row.volume || 0),
      marketCap: parseNumber(row.market_cap ?? 0, 'stock market_cap'),
      category: row.sector || 'unknown',
      history: (historyByStock.get(row.id) || []).slice(-10),
    };
  };
}
