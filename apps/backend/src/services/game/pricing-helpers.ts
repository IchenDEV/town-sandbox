export function assertPositive(amount: number, field: string): void {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error(`${field} must be a positive number`);
  }
}

export function parseBalance(raw: unknown): number {
  const num = Number.parseFloat(String(raw));
  if (!Number.isFinite(num)) {
    throw new Error('Invalid balance in database');
  }
  return num;
}

const BASE_WAGE_PER_HOUR = 10;

export interface WageParams {
  hours: number;
  skillMultiplier: number;
  inflationRate: number;
}

export function calculateWorkEarnings(
  hours: number,
  skillMultiplier: number = 1.0,
  inflationRate: number = 0
): number {
  const baseEarnings = hours * BASE_WAGE_PER_HOUR;
  const inflationFactor = 1 + inflationRate;
  return Math.floor(baseEarnings * skillMultiplier * inflationFactor);
}

export function validateWorkHours(hours: number): void {
  if (!Number.isFinite(hours) || !Number.isInteger(hours) || hours <= 0) {
    throw new Error('Hours must be a positive integer');
  }
  if (hours > 8) {
    throw new Error('Hours cannot exceed 8 per action');
  }
}
