import { logger } from '../../utils/logger';
import { economicIndicatorsService } from './economic-indicators';
import { centralBankService } from './central-bank';
import { governmentService } from './government';
import { virtualAgentManager } from '../agent/virtual-agent-manager';

/**
 * 经济控制器 - 主编排器
 * 定期更新经济指标，驱动央行和政府政策
 */
export class EconomyController {
  private updateInterval: NodeJS.Timeout | null = null;
  private isRunning = false;
  private previousMoneySupply = 0; // 用于计算真实通胀率
  private totalAgents = 100; // 模拟总人口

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
    if (typeof this.updateInterval === 'object' && 'unref' in this.updateInterval) {
      this.updateInterval.unref();
    }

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

  hasBackgroundTimer(): boolean {
    return this.updateInterval !== null;
  }

  async runOnce(): Promise<void> {
    await this.update();
  }

  /**
   * 计算真实失业率
   * 失业率 = 1 - (在线agent数 / 总人口)
   * 简化：如果没有在线数据，返回默认 5%
   */
  private calculateUnemploymentRate(): number {
    const onlineAgents = virtualAgentManager.getConnectedAgents();

    // 如果没有在线 agent，使用默认失业率
    if (onlineAgents.length === 0) {
      return 0.05;
    }

    // 失业率 = 1 - (在线人口 / 总人口)
    // 假设有 20% 的人口是"就业"的（即在线的 agent）
    // 80% 是"失业"的（不活跃的）
    const employmentRate = Math.min(0.3, onlineAgents.length / this.totalAgents);
    const unemploymentRate = 1 - employmentRate;

    return Math.max(0.02, Math.min(0.20, unemploymentRate)); // 限制在 2%-20%
  }

  /**
   * 设置总人口（用于失业率计算）
   */
  setTotalAgents(count: number): void {
    this.totalAgents = count;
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

      // 3. 计算真实失业率
      const unemploymentRate = this.calculateUnemploymentRate();

      // 4. 央行调整政策
      centralBankService.adjustPolicy(inflationRate, unemploymentRate);

      // 5. 政府自动稳定
      governmentService.autoStabilize(inflationRate);

      // 6. 政府支出（福利分发）- 向低收入 agent 注入货币
      await governmentService.distributeWelfare(3);

      const bankState = centralBankService.getState();
      const govtState = governmentService.getState();
      logger.info(
        `Economy: inflation=${(inflationRate * 100).toFixed(2)}%, ` +
        `rate=${(bankState.interestRate * 100).toFixed(1)}%, ` +
        `unemployment=${(unemploymentRate * 100).toFixed(1)}%, ` +
        `supply=${moneySupply.toFixed(0)}, ` +
        `govt_injected=${govtState.totalInjected}`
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
      isRunning: this.isRunning,
      unemploymentRate: this.calculateUnemploymentRate(),
    };
  }
}

export const economyController = new EconomyController();
