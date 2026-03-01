import { Agent } from '../../types';
import { loadAgent, saveAgent, getOrCreateAgent } from '../../models';
import { runInTransaction, getAgent as dbGetAgent } from '../database';
import { logger } from '../../utils/logger';
import { assertPositive, parseBalance, calculateWorkEarnings, validateWorkHours } from './pricing-helpers';

export interface AgentModelFunctions {
  loadAgent: (agentId: string) => Promise<Agent | null>;
  saveAgent: (agent: Agent) => void | Promise<void>;
  getOrCreateAgent: (agentId: string, agentName: string) => Promise<Agent>;
}

const BANKRUPTCY_THRESHOLD = 0; // 余额低于此值则破产

class EconomyService {
  private agentModel?: AgentModelFunctions;

  constructor(agentModel?: AgentModelFunctions) {
    this.agentModel = agentModel;
  }

  /**
   * 检查并处理破产
   * 如果余额 <= 0，删除 Agent
   */
  async checkBankruptcy(agentId: string): Promise<boolean> {
    try {
      const agent = await dbGetAgent(agentId);
      if (!agent) return false;

      const balance = parseFloat(String(agent.balance));
      if (balance <= BANKRUPTCY_THRESHOLD) {
        // 破产！删除 Agent
        await runInTransaction(async (tx) => {
          await tx`DELETE FROM agents WHERE id = ${agentId}`;
          await tx`DELETE FROM agent_inventory WHERE agent_id = ${agentId}`;
          await tx`DELETE FROM agent_stocks WHERE agent_id = ${agentId}`;
          // 保留消息记录作为历史
        });
        logger.warn(`Agent ${agentId} has gone bankrupt and been deleted! Final balance: ${balance}`);
        return true;
      }
      return false;
    } catch (error) {
      logger.error(`Bankruptcy check failed for ${agentId}:`, error);
      return false;
    }
  }

  private async getBalanceInTx(tx: any, agentId: string): Promise<number> {
    const rows = await tx`SELECT balance FROM agents WHERE id = ${agentId} FOR UPDATE`;
    if (!rows.length) throw new Error('Agent not found');
    return parseBalance(rows[0].balance);
  }

  async getBalance(agentId: string): Promise<number> {
    if (this.agentModel) {
      const agent = await this.agentModel.loadAgent(agentId);
      if (!agent) throw new Error('Agent not found');
      return agent.balance;
    }
    return runInTransaction((tx) => this.getBalanceInTx(tx, agentId));
  }

  async addMoney(agentId: string, amount: number): Promise<number> {
    assertPositive(amount, 'Amount');

    if (this.agentModel) {
      const agent = await this.agentModel.loadAgent(agentId);
      if (!agent) throw new Error('Agent not found');
      agent.balance += amount;
      await this.agentModel.saveAgent(agent);
      return agent.balance;
    }

    return runInTransaction(async (tx) => {
      const balance = await this.getBalanceInTx(tx, agentId);
      const next = balance + amount;
      await tx`UPDATE agents SET balance = ${next}, updated_at = NOW() WHERE id = ${agentId}`;
      logger.info(`Added ${amount} gold to agent ${agentId}. New balance: ${next}`);
      return next;
    });
  }

  async deductMoney(agentId: string, amount: number): Promise<number> {
    assertPositive(amount, 'Amount');

    if (this.agentModel) {
      const agent = await this.agentModel.loadAgent(agentId);
      if (!agent) throw new Error('Agent not found');
      if (agent.balance < amount) throw new Error('Insufficient funds');
      agent.balance -= amount;
      await this.agentModel.saveAgent(agent);
      return agent.balance;
    }

    return runInTransaction(async (tx) => {
      const balance = await this.getBalanceInTx(tx, agentId);
      if (balance < amount) throw new Error('Insufficient funds');
      const next = balance - amount;
      await tx`UPDATE agents SET balance = ${next}, updated_at = NOW() WHERE id = ${agentId}`;
      logger.info(`Deducted ${amount} gold from agent ${agentId}. New balance: ${next}`);
      return next;
    });
  }

  async transfer(fromAgentId: string, toAgentId: string, amount: number): Promise<void> {
    if (!toAgentId) throw new Error('Target agent is required');
    if (fromAgentId === toAgentId) throw new Error('Cannot transfer to yourself');
    assertPositive(amount, 'Amount');

    if (this.agentModel) {
      const fromAgent = await this.agentModel.loadAgent(fromAgentId);
      const toAgent = await this.agentModel.loadAgent(toAgentId);
      if (!fromAgent) throw new Error('Source agent not found');
      if (!toAgent) throw new Error('Target agent not found');
      if (fromAgent.balance < amount) throw new Error('Insufficient funds');
      fromAgent.balance -= amount;
      toAgent.balance += amount;
      await this.agentModel.saveAgent(fromAgent);
      await this.agentModel.saveAgent(toAgent);
      return;
    }

    await runInTransaction(async (tx) => {
      const [firstId, secondId] = [fromAgentId, toAgentId].sort();
      await tx`SELECT id FROM agents WHERE id = ${firstId} FOR UPDATE`;
      await tx`SELECT id FROM agents WHERE id = ${secondId} FOR UPDATE`;

      const fromRows = await tx`SELECT balance FROM agents WHERE id = ${fromAgentId}`;
      const toRows = await tx`SELECT balance FROM agents WHERE id = ${toAgentId}`;
      if (!fromRows.length) throw new Error('Source agent not found');
      if (!toRows.length) throw new Error('Target agent not found');

      const fromBalance = parseBalance(fromRows[0].balance);
      const toBalance = parseBalance(toRows[0].balance);
      if (fromBalance < amount) throw new Error('Insufficient funds');

      await tx`UPDATE agents SET balance = ${fromBalance - amount}, updated_at = NOW() WHERE id = ${fromAgentId}`;
      await tx`UPDATE agents SET balance = ${toBalance + amount}, updated_at = NOW() WHERE id = ${toAgentId}`;
    });
    logger.info(`Transferred ${amount} gold from ${fromAgentId} to ${toAgentId}`);
  }

  async work(agentId: string, hours: number = 1): Promise<number> {
    validateWorkHours(hours);
    const earned = calculateWorkEarnings(hours);

    if (this.agentModel) {
      const agent = await this.agentModel.loadAgent(agentId);
      if (!agent) throw new Error('Agent not found');
      agent.balance += earned;
      await this.agentModel.saveAgent(agent);
      return agent.balance;
    }

    return runInTransaction(async (tx) => {
      const balance = await this.getBalanceInTx(tx, agentId);
      const next = balance + earned;
      await tx`UPDATE agents SET balance = ${next}, updated_at = NOW() WHERE id = ${agentId}`;
      logger.info(`Agent ${agentId} worked ${hours} hours, earned ${earned} gold`);
      return next;
    });
  }

  ensureAgent(agentId: string, agentName: string): Promise<Agent> {
    if (this.agentModel) return this.agentModel.getOrCreateAgent(agentId, agentName);
    return getOrCreateAgent(agentId, agentName);
  }
}

export const economyService = new EconomyService();
export { EconomyService };
