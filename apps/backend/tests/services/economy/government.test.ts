import { describe, it, expect } from 'bun:test';
import { GovernmentService } from '../../../src/services/economy/government';

describe('GovernmentService', () => {
  it('should have default tax rate', () => {
    const govt = new GovernmentService();
    expect(govt.getState().taxRate).toBe(0.10);
  });

  it('should calculate spending multiplier', () => {
    const govt = new GovernmentService();
    const multiplier = govt.calculateMultiplier(0.1, 0.7);
    // 乘数 = 1 / (1 - 0.7 * 0.9) ≈ 2.7
    expect(multiplier).toBeCloseTo(2.7, 1);
  });

  it('should auto-stabilize with high inflation', () => {
    const govt = new GovernmentService();
    // 高通胀应该增加税收
    const initialRate = govt.getState().taxRate;
    govt.autoStabilize(0.08); // 8% 通胀
    expect(govt.getState().taxRate).toBeGreaterThan(initialRate);
  });

  it('should auto-stabilize with deflation', () => {
    const govt = new GovernmentService();
    // 通缩应该减少税收
    const initialRate = govt.getState().taxRate;
    govt.autoStabilize(-0.05); // -5% 通胀（通缩）
    expect(govt.getState().taxRate).toBeLessThan(initialRate);
  });

  it('should set spending directly', () => {
    const govt = new GovernmentService();
    govt.setSpending(5000);
    expect(govt.getState().spending).toBe(5000);
  });
});
