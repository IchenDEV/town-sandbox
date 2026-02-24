import { logger } from '../../utils/logger';
import { economicIndicatorsService } from './economic-indicators';
import { centralBankService } from './central-bank';
import { governmentService } from './government';

/**
 * 经济控制器 - 主编排器
 * 定期更新经济指标，驱动央行和政府政策
 */
export class EconomyController {
  private updateInterval: NodeJS.Timeout | null = null;
  private isRunning = false;
  private previousMoneySupply = 0; // 用于计算真实通胀率
  private lastUnemploymentRate = 0.05; // 默认失业率 5%

  start(updateIntervalMs: number = 60000): void {
    if (this.isRunning) {
      logger.warn('EconomyController: already running');
      return;
    }

    this.isRunning = true;
    this.updateInterval = setInterval(() => {
      this.update().catch(err => {
        logger.error('EconomyController: update failed', err);
      });
    }, updateIntervalMs);

    logger.info(`EconomyController started with ${updateIntervalMs}ms interval`);
  }

  stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.isRunning = false;
    logger.info('EconomyController stopped');
  }

  /**
   * 设置失业率（从外部更新）
   */
  setUnemploymentRate(rate: number): void {
    this.lastUnemploymentRate = rate;
  }

  private async update(): Promise<void> {
    try {
      // 1. 计算货币供应量
      const moneySupply = await economicIndicatorsService.calculateMoneySupply();

      // 2. 计算真实通胀率（使用上一轮的货币供应量）
      let inflationRate = 0;
      if (this.previousMoneySupply > 0) {
        inflationRate = economicIndicatorsService.calculateInflationRate(
          this.previousMoneySupply,
          moneySupply
        );
      }
      this.previousMoneySupply = moneySupply;

      // 保存当前供应量到央行
      centralBankService.setMoneySupply(moneySupply);

      // 3. 央行调整政策
      centralBankService.adjustPolicy(inflationRate, this.lastUnemploymentRate);

      // 4. 政府自动稳定
      governmentService.autoStabilize(inflationRate);

      const bankState = centralBankService.getState();
      logger.info(
        `Economy: inflation=${(inflationRate * 100).toFixed(2)}%, ` +
        `rate=${(bankState.interestRate * 100).toFixed(1)}%, ` +
        `supply=${moneySupply.toFixed(0)}`
      );
    } catch (error) {
      logger.warn('Economy update failed:', error);
    }
  }

  /**
   * 获取当前经济状态摘要
   */
  getStatus() {
    return {
      centralBank: centralBankService.getState(),
      government: governmentService.getState(),
      isRunning: this.isRunning
    };
  }
}

export const economyController = new EconomyController();
