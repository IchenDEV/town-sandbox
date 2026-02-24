import { logger } from '../../utils/logger';

export interface CentralBankState {
  interestRate: number;
  reserveRatio: number;
  targetInflation: number;
  totalMoneySupply: number;
  currentInflation: number;
  unemploymentRate: number;
  lastUpdated: number;
}

/**
 * 央行服务 - 凯恩斯主义经济调控核心
 * 负责利率政策和货币供应调节
 */
export class CentralBankService {
  private state: CentralBankState = {
    interestRate: 0.05,        // 默认 5% 利率
    reserveRatio: 0.10,        // 10% 准备金率
    targetInflation: 0.02,    // 2% 目标通胀
    totalMoneySupply: 0,
    currentInflation: 0,
    unemploymentRate: 0.05,   // 5% 失业率（简化）
    lastUpdated: Date.now()
  };

  getState(): CentralBankState {
    return { ...this.state };
  }

  /**
   * 设置利率（手动调控）
   */
  setInterestRate(rate: number): void {
    this.state.interestRate = Math.max(0.01, Math.min(0.20, rate));
    this.state.lastUpdated = Date.now();
    logger.info(`CentralBank: interest rate set to ${(this.state.interestRate * 100).toFixed(1)}%`);
  }

  /**
   * 根据经济状况自动调整政策（泰勒规则简化版）
   * @param currentInflation 当前通胀率
   * @param unemployment 失业率
   */
  adjustPolicy(currentInflation: number, unemployment: number): void {
    this.state.currentInflation = currentInflation;
    this.state.unemploymentRate = unemployment;

    const INFLATION_THRESHOLD = 0.02; // 通胀容忍阈值
    const UNEMPLOYMENT_THRESHOLD = 0.02; // 失业率容忍阈值

    // 通胀高于目标 + 阈值：提高利率抑制通胀
    if (currentInflation > this.state.targetInflation + INFLATION_THRESHOLD) {
      const increase = Math.min(
        currentInflation - this.state.targetInflation - INFLATION_THRESHOLD,
        0.05
      );
      this.setInterestRate(this.state.interestRate + increase);
      logger.info(`CentralBank: raised rate to combat inflation (${(currentInflation * 100).toFixed(1)}%)`);
    }

    // 失业率高于目标 + 阈值：降低利率刺激经济
    if (unemployment > 0.05 + UNEMPLOYMENT_THRESHOLD) {
      const decrease = Math.min(
        unemployment - 0.05 - UNEMPLOYMENT_THRESHOLD,
        0.05
      );
      this.setInterestRate(Math.max(0.01, this.state.interestRate - decrease));
      logger.info(`CentralBank: lowered rate to stimulate economy (unemployment: ${(unemployment * 100).toFixed(1)}%)`);
    }

    // 通胀过低（通缩风险）：降低利率
    if (currentInflation < -0.02) {
      this.setInterestRate(Math.max(0.01, this.state.interestRate - 0.01));
      logger.warn(`CentralBank: lowered rate to prevent deflation`);
    }
  }

  /**
   * 更新货币供应量
   */
  setMoneySupply(amount: number): void {
    this.state.totalMoneySupply = amount;
    this.state.lastUpdated = Date.now();
  }

  /**
   * 获取当前利率（用于其他服务计算）
   */
  getInterestRate(): number {
    return this.state.interestRate;
  }

  /**
   * 获取目标通胀率
   */
  getTargetInflation(): number {
    return this.state.targetInflation;
  }
}

export const centralBankService = new CentralBankService();
