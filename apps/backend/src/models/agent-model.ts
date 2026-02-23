import { Agent, Inventory } from '../types';
import { logger } from '../utils/logger';
import {
  createAgent as dbCreateAgent,
  getAgent as dbGetAgent,
  updateAgent as dbUpdateAgent,
  getAgentInventory,
  getAgentQuests,
  setAgentInventoryItem,
  updateAgentQuest,
} from '../services/database';

const agentCache = new Map<string, Agent>();

async function loadAgentFromDb(agentId: string): Promise<Agent | null> {
  try {
    const dbAgent = await dbGetAgent(agentId);
    if (!dbAgent) {
      return null;
    }

    const inventoryRows = await getAgentInventory(agentId);
    const inventory: Inventory = { items: {} };
    for (const row of inventoryRows) {
      inventory.items[row.itemId] = row.quantity ?? 0;
    }

    const questRows = await getAgentQuests(agentId);
    const quests: Record<string, unknown> = {};
    for (const row of questRows) {
      quests[row.questId] = {
        questId: row.questId,
        status: row.status,
        progress: row.progress,
        acceptedAt: row.startedAt ? new Date(row.startedAt).getTime() : Date.now(),
        completedAt: row.completedAt ? new Date(row.completedAt).getTime() : undefined,
      };
    }

    const agent: Agent = {
      id: dbAgent.id,
      name: dbAgent.name,
      balance: parseFloat(dbAgent.balance ?? '100'),
      location: dbAgent.location ?? 'town_square',
      level: dbAgent.level || 1,
      experience: dbAgent.experience || 0,
      reputation: dbAgent.reputation || 0,
      inventory,
      quests: quests as Agent['quests'],
      createdAt: dbAgent.createdAt ? new Date(dbAgent.createdAt).getTime() : Date.now(),
    };

    agentCache.set(agent.id, agent);
    return agent;
  } catch (error) {
    logger.warn(`Failed to load agent ${agentId} from database:`, error);
    return null;
  }
}

async function saveAgentToDb(agent: Agent): Promise<void> {
  await dbUpdateAgent(agent.id, {
    name: agent.name,
    balance: agent.balance,
    location: agent.location,
    level: agent.level || 1,
    experience: agent.experience || 0,
    reputation: agent.reputation || 0,
  });
}

async function saveInventoryToDb(agentId: string, inventory: Inventory): Promise<void> {
  const currentInventory = await getAgentInventory(agentId);
  const currentItems = new Map<string, number>(currentInventory.map((row) => [row.itemId, row.quantity ?? 0]));
  const newItems = new Set(Object.keys(inventory.items));

  for (const [itemId] of currentItems) {
    if (!newItems.has(itemId)) {
      await setAgentInventoryItem(agentId, itemId, 0);
    }
  }

  for (const [itemId, quantity] of Object.entries(inventory.items)) {
    await setAgentInventoryItem(agentId, itemId, quantity);
  }
}

async function saveQuestsToDb(agentId: string, quests: Agent['quests']): Promise<void> {
  if (!quests) return;

  for (const [questId, progress] of Object.entries(quests)) {
    await updateAgentQuest(agentId, questId, progress.status, progress as unknown as object);
  }
}

export function loadAgentSync(agentId: string): Agent | null {
  return agentCache.get(agentId) || null;
}

export async function loadAgent(agentId: string): Promise<Agent | null> {
  return loadAgentFromDb(agentId);
}

export async function saveAgent(agent: Agent): Promise<void> {
  try {
    await saveAgentToDb(agent);
    await saveInventoryToDb(agent.id, agent.inventory);
    await saveQuestsToDb(agent.id, agent.quests);
    agentCache.set(agent.id, agent);
  } catch (err) {
    logger.warn(`Failed to save agent ${agent.id} to database:`, err);
    throw err;
  }
}

export async function createAgent(agentId: string, agentName: string): Promise<Agent> {
  await dbCreateAgent(agentId, agentName);
  const created = await loadAgent(agentId);
  if (!created) {
    throw new Error(`Failed to create agent ${agentId}`);
  }
  logger.info(`Created new agent: ${agentId} (${agentName})`);
  return created;
}

export async function getOrCreateAgent(agentId: string, agentName: string): Promise<Agent> {
  const existing = await loadAgent(agentId);
  if (existing) {
    return existing;
  }
  return createAgent(agentId, agentName);
}
