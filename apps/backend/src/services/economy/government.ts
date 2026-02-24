import { logger } from '../../utils/logger';

export interface GovernmentState {
  taxRate: number;          // 消费税税率
  spending: number;         // 政府支出
  taxRevenue: number;       // 税收收入
  lastUpdated: number;
}

/**
 * 政府财政服务 - 凯恩斯主义自动稳定器
 * 负责税收和支出政策，调节经济周期
 */
export class GovernmentService {
  private state: GovernmentState = {
    taxRate: 0.10,          // 默认 10% 消费税
    spending: 1000,         // 初始政府支出
    taxRevenue: 0,
    lastUpdated: Date.now()
  };

  private readonly MPC = 0.7; // 边际消费倾向
  private readonly MIN_TAX_RATE = 0.05;
  private readonly MAX_TAX_RATE = 0.30;

  getState(): GovernmentState {
    return { ...this.state };
  }

  /**
   * 设置消费税税率
   */
  setTaxRate(rate: number): void {
    this.state.taxRate = Math.max(this.MIN_TAX_RATE, Math.min(this.MAX_TAX_RATE, rate));
    this.state.lastUpdated = Date.now();
    logger.info(`Government: tax rate set to ${(this.state.taxRate * 100).toFixed(1)}%`);
  }

  /**
   * 设置政府支出
   */
  setSpending(amount: number): void {
    this.state.spending = Math.max(0, amount);
    this.state.lastUpdated = Date.now();
    logger.info(`Government: spending set to ${this.state.spending}`);
  }

  /**
   * 计算政府支出乘数
   * 乘数 = 1 / (1 - MPC × (1 - taxRate))
   */
  calculateMultiplier(taxRate: number = this.state.taxRate, mpc: number = this.MPC): number {
    return 1 / (1 - mpc * (1 - taxRate));
  }

  /**
   * 自动稳定器 - 根据通胀调整政策
   * 高通胀：增加税收，减少支出
   * 低通胀/通缩：减少税收，增加支出
   */
  autoStabilize(inflation: number): void {
    const HIGH_INFLATION = 0.05;
    const DEFLATION = -0.02;

    if (inflation > HIGH_INFLATION) {
      // 高通胀：增加税收 1%，削减支出 5%
      this.setTaxRate(this.state.taxRate + 0.01);
      this.setSpending(Math.floor(this.state.spending * 0.95));
      logger.info(`Government: raising taxes to combat inflation`);
    } else if (inflation < DEFLATION) {
      // 通缩风险：降低税收 1%，增加支出 10%
      this.setTaxRate(Math.max(this.MIN_TAX_RATE, this.state.taxRate - 0.01));
      this.setSpending(Math.floor(this.state.spending * 1.1));
      logger.warn(`Government: lowering taxes and increasing spending to prevent deflation`);
    }
  }

  /**
   * 执行政府支出（注入货币到经济）
   * 返回实际支出金额（考虑乘数效应）
   */
  executeSpending(): number {
    const multiplier = this.calculateMultiplier();
    const totalEconomicImpact = this.state.spending * multiplier;
    logger.info(`Government: spending ${this.state.spending} → economic impact ${totalEconomicImpact.toFixed(2)}`);
    return this.state.spending;
  }

  /**
   * 获取边际消费倾向
   */
  getMPC(): number {
    return this.MPC;
  }
}

export const governmentService = new GovernmentService();
