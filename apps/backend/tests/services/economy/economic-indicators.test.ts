import { describe, it, expect, beforeEach } from 'bun:test';
import { EconomicIndicatorsService } from '../../../src/services/economy/economic-indicators';

describe('EconomicIndicatorsService', () => {
  let service: EconomicIndicatorsService;

  beforeEach(() => {
    service = new EconomicIndicatorsService();
  });

  it('should calculate inflation rate correctly', () => {
    // 模拟货币供应从 10000 增加到 10500
    const rate = service.calculateInflationRate(10000, 10500);
    expect(rate).toBeCloseTo(0.05, 2);
  });

  it('should get consumption propensity based on income', () => {
    expect(service.getConsumptionPropensity(30)).toBe(0.9);   // 贫困
    expect(service.getConsumptionPropensity(100)).toBe(0.7);  // 中产
    expect(service.getConsumptionPropensity(600)).toBe(0.3);   // 富裕
  });

  it('should return 0.5 for middle income', () => {
    expect(service.getConsumptionPropensity(300)).toBe(0.5);
  });
});
