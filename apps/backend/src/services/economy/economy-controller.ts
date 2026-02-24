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

  private async update(): Promise<void> {
    try {
      // 1. 计算货币供应量
      const moneySupply = await economicIndicatorsService.calculateMoneySupply();
      centralBankService.setMoneySupply(moneySupply);

      // 2. 计算通胀率（简化：与目标比较）
      const previousSupply = moneySupply * 0.98; // 假设上次供应略少
      const inflationRate = economicIndicatorsService.calculateInflationRate(
        previousSupply,
        moneySupply
      );

      // 3. 央行调整政策
      centralBankService.adjustPolicy(inflationRate, 0.05); // TODO: 真实失业率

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
