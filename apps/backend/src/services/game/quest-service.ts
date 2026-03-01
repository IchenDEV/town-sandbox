import { readFileSync } from 'fs';
import { join } from 'path';
import { db } from '../database';
import { agentQuests, AgentQuest } from '../../db/tables-core';
import { eq, and } from 'drizzle-orm';
import { logger } from '../../utils/logger';

export interface QuestDefinition {
  id: string;
  name: string;
  description: string;
  type: string;
  target: string;
  reward: number;
  difficulty: number;
}

export interface QuestProgress {
  current: number;
  target: number;
  completed: boolean;
}

interface QuestData {
  quests: QuestDefinition[];
}

class QuestService {
  private quests: Map<string, QuestDefinition> = new Map();
  private initialized = false;

  constructor() {
    this.loadQuests();
  }

  private loadQuests(): void {
    if (this.initialized) return;
    try {
      const data = JSON.parse(
        readFileSync(join(process.cwd(), 'data', 'quests.json'), 'utf-8')
      ) as QuestData;
      for (const quest of data.quests) {
        this.quests.set(quest.id, quest);
      }
      this.initialized = true;
      logger.info(`Loaded ${this.quests.size} quest definitions`);
    } catch (error) {
      logger.error('Failed to load quest data:', error);
    }
  }

  getQuest(id: string): QuestDefinition | undefined {
    return this.quests.get(id);
  }

  getAllQuests(): QuestDefinition[] {
    return Array.from(this.quests.values());
  }

  async getAgentQuests(agentId: string): Promise<Array<QuestDefinition & { status: string; progress: QuestProgress }>> {
    const rows = await db.select().from(agentQuests).where(eq(agentQuests.agentId, agentId));
    return rows.map((row: AgentQuest) => {
      const quest = this.quests.get(row.questId);
      if (!quest) return null;
      const progress = (row.progress as QuestProgress) || { current: 0, target: 1, completed: false };
      return {
        ...quest,
        status: row.status,
        progress,
      };
    }).filter(Boolean) as Array<QuestDefinition & { status: string; progress: QuestProgress }>;
  }

  async getAvailableQuests(agentId: string): Promise<QuestDefinition[]> {
    const agentQuestsData = await db.select().from(agentQuests).where(eq(agentQuests.agentId, agentId));
    const activeQuestIds = new Set(agentQuestsData.map((q: AgentQuest) => q.questId));
    return this.getAllQuests().filter(q => !activeQuestIds.has(q.id));
  }

  async startQuest(agentId: string, questId: string): Promise<boolean> {
    const quest = this.quests.get(questId);
    if (!quest) {
      throw new Error('Quest not found');
    }

    // Check if already started
    const existing = await db.select().from(agentQuests)
      .where(and(eq(agentQuests.agentId, agentId), eq(agentQuests.questId, questId)));
    if (existing.length > 0) {
      return false;
    }

    const targetNum = parseInt(quest.target) || 1;
    await db.insert(agentQuests).values({
      agentId,
      questId,
      status: 'active',
      progress: { current: 0, target: targetNum, completed: false },
    });
    logger.info(`Agent ${agentId} started quest: ${questId}`);
    return true;
  }

  async updateProgress(agentId: string, questType: string, amount: number = 1): Promise<number> {
    // Find all active quests of this type
    const rows = await db.select().from(agentQuests)
      .where(and(eq(agentQuests.agentId, agentId), eq(agentQuests.status, 'active')));

    let totalReward = 0;
    for (const row of rows) {
      const quest = this.quests.get(row.questId);
      if (!quest || quest.type !== questType) continue;

      const progress = (row.progress as QuestProgress) || { current: 0, target: 1, completed: false };
      if (progress.completed) continue;

      // Handle special targets
      let shouldProgress = false;
      if (quest.target === 'any' || quest.target === 'all') {
        shouldProgress = true;
      } else if (questType === 'balance') {
        // For balance quests, check if target reached
        if (amount >= parseInt(quest.target)) {
          shouldProgress = true;
        }
      }

      if (shouldProgress) {
        progress.current += amount;
        if (progress.current >= progress.target) {
          progress.completed = true;
          progress.current = progress.target;
          totalReward += quest.reward;
        }
        await db.update(agentQuests)
          .set({ progress })
          .where(eq(agentQuests.id, row.id));
      }
    }
    return totalReward;
  }

  async claimReward(agentId: string, questId: string): Promise<number> {
    const quest = this.quests.get(questId);
    if (!quest) {
      throw new Error('Quest not found');
    }

    const rows = await db.select().from(agentQuests)
      .where(and(eq(agentQuests.agentId, agentId), eq(agentQuests.questId, questId)));

    if (rows.length === 0) {
      throw new Error('Quest not started');
    }

    const row = rows[0];
    const progress = (row.progress as QuestProgress) || { completed: false };

    if (!progress.completed) {
      throw new Error('Quest not completed');
    }

    if (row.status === 'completed') {
      throw new Error('Reward already claimed');
    }

    await db.update(agentQuests)
      .set({ status: 'completed', completedAt: new Date() })
      .where(eq(agentQuests.id, row.id));

    logger.info(`Agent ${agentId} claimed reward for quest ${questId}: ${quest.reward} gold`);
    return quest.reward;
  }

  async getCompletedQuests(agentId: string): Promise<string[]> {
    const rows = await db.select().from(agentQuests)
      .where(and(eq(agentQuests.agentId, agentId), eq(agentQuests.status, 'completed')));
    return rows.map((r: AgentQuest) => r.questId);
  }
}

export const questService = new QuestService();
export { QuestService };
