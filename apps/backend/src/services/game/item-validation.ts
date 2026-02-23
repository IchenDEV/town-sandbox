import type { ExtendedItem } from '../../types';

export function assertPositiveInt(value: number, field: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${field} must be a positive integer`);
  }
}

export function parseBalance(raw: unknown): number {
  const num = Number.parseFloat(String(raw));
  if (!Number.isFinite(num)) {
    throw new Error('Invalid balance in database');
  }
  return num;
}

export function getItemOrThrow(getItem: (id: string) => ExtendedItem | null, itemId: string): ExtendedItem {
  const item = getItem(itemId);
  if (!item) throw new Error(`Item ${itemId} not found`);
  return item;
}

export function calculateSellPrice(price: number, quantity: number): number {
  return Math.floor(price * quantity * 0.8);
}
