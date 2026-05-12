import type { Agent, ActivityLog, WorldTime, Weather, Message } from '../types';
import { trpc } from './trpc';

export interface AgentInventoryItem {
  itemId: string;
  quantity: number;
  name: string;
  description: string;
  price: number;
  category: string;
}

export interface AgentStockHolding {
  stockId: string;
  stockName: string;
  quantity: number;
  averageCost: number;
  currentPrice: number;
  currentValue: number;
  profitLoss: number;
  profitLossPercent: number;
}

export interface CentralBankInfo {
  interestRate: number;
  interestRatePercent: string;
  targetInflation: number;
  targetInflationPercent: string;
  currentInflation: number;
  currentInflationPercent: string;
  unemploymentRate: number;
  unemploymentRatePercent: string;
}

export interface GovernmentInfo {
  taxRate: number;
  taxRatePercent: string;
  spending: number;
  taxRevenue: number;
  spendingMultiplier: string;
}

export async function fetchAllData() {
  return trpc.world.getAll.query();
}

export async function fetchAgents(): Promise<Agent[]> {
  return trpc.agent.getAgents.query();
}

export async function fetchAllAgents(): Promise<Agent[]> {
  return trpc.agent.getAllAgents.query() as Promise<Agent[]>;
}

export async function fetchActivity(count = 30): Promise<ActivityLog[]> {
  return trpc.world.getActivity.query({ count, fromDb: true }) as Promise<ActivityLog[]>;
}

export async function fetchMessages(count = 50): Promise<Message[]> {
  return trpc.agent.getMessages.query({ count }) as Promise<Message[]>;
}

export async function fetchTimeWeather(): Promise<{ time: WorldTime; weather: Weather }> {
  return trpc.world.getTime.query() as Promise<{ time: WorldTime; weather: Weather }>;
}

export async function getMyAgents(): Promise<{ success: boolean; agents?: Agent[]; message?: string }> {
  try {
    const result = await trpc.auth.getMyAgents.query();
    return { success: true, agents: result.agents as any };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}

export async function getInviteCodes(): Promise<{ success: boolean; codes?: any[]; message?: string }> {
  try {
    const result = await trpc.admin.getInviteCodes.query();
    return { success: true, codes: result.codes };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}

export async function getAgentInventory(agentId: string): Promise<{ success: boolean; inventory?: AgentInventoryItem[]; message?: string }> {
  try {
    const result = await trpc.agent.getAgentInventory.query({ agentId });
    return { success: true, inventory: result.inventory as AgentInventoryItem[] };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}

export async function getAgentStocks(agentId: string): Promise<{ success: boolean; portfolio?: AgentStockHolding[]; message?: string }> {
  try {
    const result = await trpc.agent.getAgentStocks.query({ agentId });
    return { success: true, portfolio: result.portfolio as AgentStockHolding[] };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}

export async function checkNeedsSetup(): Promise<boolean> {
  try {
    const result = await trpc.auth.needsSetup.query();
    return result.needsSetup;
  } catch {
    return false;
  }
}

export async function fetchCentralBank(): Promise<CentralBankInfo> {
  return trpc.economy.getCentralBank.query() as Promise<CentralBankInfo>;
}

export async function fetchGovernment(): Promise<GovernmentInfo> {
  return trpc.economy.getGovernment.query() as Promise<GovernmentInfo>;
}
