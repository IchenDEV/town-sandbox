import { logger } from '../../utils/logger';
import { runInTransaction } from '../database';

export class EconomicIndicatorsService {
  /**
   * 计算通胀率
   * 基于费雪方程：通胀率 = (当前供应 - 上期供应) / 上期供应
   */
  calculateInflationRate(previousSupply: number, currentSupply: number): number {
    if (previousSupply <= 0) return 0;
    return (currentSupply - previousSupply) / previousSupply;
  }

  /**
   * 根据收入获取消费倾向
   * 收入越低，消费倾向越高（凯恩斯主义）
   * - 贫困 (< 50): 90% 消费
   * - 中产 (50-200): 70% 消费
   * - 小康 (200-500): 50% 消费
   * - 富裕 (> 500): 30% 消费
   */
  getConsumptionPropensity(income: number): number {
    if (income < 50) return 0.9;
    if (income < 200) return 0.7;
    if (income < 500) return 0.5;
    return 0.3;
  }

  /**
   * 计算货币供应量 - 从数据库查询所有 agent 余额总和
   */
  async calculateMoneySupply(): Promise<number> {
    try {
      const result = await runInTransaction(async (tx) => {
        return await tx`SELECT COALESCE(SUM(balance), 0) as total FROM agents`;
      });
      const total = result[0]?.total;
      return typeof total === 'number' ? total : parseFloat(total) || 0;
    } catch (error) {
      logger.warn('Failed to calculate money supply:', error);
      return 0;
    }
  }

  /**
   * 计算货币流通速度 (简化版)
   * V = (GDP / M)
   */
  async calculateVelocity(gdp: number): Promise<number> {
    const moneySupply = await this.calculateMoneySupply();
    if (moneySupply <= 0) return 0;
    return gdp / moneySupply;
  }
}

export const economicIndicatorsService = new EconomicIndicatorsService();
