import { describe, it, expect } from 'bun:test';
import { CentralBankService } from '../../../src/services/economy/central-bank';

describe('CentralBankService', () => {
  it('should have default interest rate', () => {
    const bank = new CentralBankService();
    const state = bank.getState();
    expect(state.interestRate).toBe(0.05);
  });

  it('should have default target inflation', () => {
    const bank = new CentralBankService();
    const state = bank.getState();
    expect(state.targetInflation).toBe(0.02);
  });

  it('should raise rate when inflation is high', () => {
    const bank = new CentralBankService();
    bank.adjustPolicy(0.10, 0.03);
    expect(bank.getState().interestRate).toBeGreaterThan(0.05);
  });

  it('should lower rate when unemployment is high', () => {
    const bank = new CentralBankService();
    bank.adjustPolicy(0.02, 0.10);
    expect(bank.getState().interestRate).toBeLessThan(0.05);
  });

  it('should clamp interest rate within bounds', () => {
    const bank = new CentralBankService();
    bank.setInterestRate(0.25);
    expect(bank.getState().interestRate).toBe(0.20);

    bank.setInterestRate(0.00);
    expect(bank.getState().interestRate).toBe(0.01);
  });

  it('should set interest rate directly', () => {
    const bank = new CentralBankService();
    bank.setInterestRate(0.15);
    expect(bank.getState().interestRate).toBe(0.15);
  });
});
