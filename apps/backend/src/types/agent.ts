import type { SocialRelation, StockPortfolio } from './social';

export interface Inventory {
  items: Record<string, number>;
}

export interface ApiKeyData {
  keys: ApiKey[];
}

export interface ApiKey {
  key: string;
  agentId: string;
  agentName: string;
}

export type QuestType = 'main' | 'side' | 'daily' | 'event';
export type QuestDifficulty = 'easy' | 'medium' | 'hard' | 'epic';
export type QuestStatus = 'available' | 'in_progress' | 'completed' | 'failed';
export type ObjectiveType = 'talk' | 'collect' | 'deliver' | 'defeat' | 'explore' | 'work' | 'trade';

export interface QuestPrerequisites {
  questIds?: string[];
  minLevel?: number;
  items?: { itemId: string; quantity: number }[];
}

export interface QuestObjective {
  id: string;
  type: ObjectiveType;
  target: string;
  quantity: number;
  description: string;
  optional: boolean;
}

export interface QuestReward {
  experience: number;
  money: number;
  items: { itemId: string; quantity: number }[];
  reputation?: number;
  title?: string;
}

export interface Quest {
  id: string;
  name: string;
  description: string;
  type: QuestType;
  difficulty: QuestDifficulty;
  level: number;
  prerequisites: QuestPrerequisites;
  objectives: QuestObjective[];
  rewards: QuestReward;
  timeLimit?: number;
  repeatable: boolean;
  cooldown?: number;
}

export interface QuestProgress {
  questId: string;
  status: QuestStatus;
  objectives: {
    objectiveId: string;
    progress: number;
    completed: boolean;
  }[];
  acceptedAt: number;
  completedAt?: number;
}

export type InvestmentType = 'bond' | 'fund' | 'business';
export type InvestmentRisk = 'low' | 'medium' | 'high';

export interface Investment {
  id: string;
  name: string;
  type: InvestmentType;
  risk: InvestmentRisk;
  minAmount: number;
  expectedReturn: number;
  duration: number;
  description: string;
}

export interface InvestmentHolding {
  investmentId: string;
  amount: number;
  purchaseDate: number;
  maturityDate: number;
  expectedReturn: number;
}

export interface InvestmentPortfolio {
  agentId: string;
  investments: InvestmentHolding[];
  totalInvested: number;
  totalValue: number;
}

export interface Agent {
  id: string;
  name: string;
  balance: number;
  location: string;
  inventory: Inventory;
  createdAt: number;
  level?: number;
  experience?: number;
  reputation?: number;
  quests?: Record<string, QuestProgress>;
  relationships?: Record<string, SocialRelation>;
  stocks?: StockPortfolio;
  properties?: string[];
  investments?: InvestmentPortfolio;
}
