import { eq, and } from 'drizzle-orm';
import * as schema from '../../db/schema';
import { db } from './database-service';

export async function getAgentInventory(agentId: string) {
  return db.select()
    .from(schema.agentInventory)
    .where(eq(schema.agentInventory.agentId, agentId));
}

export async function updateAgentInventory(agentId: string, itemId: string, quantity: number): Promise<void> {
  const existing = await db.select()
    .from(schema.agentInventory)
    .where(and(eq(schema.agentInventory.agentId, agentId), eq(schema.agentInventory.itemId, itemId)));

  if (existing.length > 0) {
    await db.update(schema.agentInventory)
      .set({ quantity: (existing[0].quantity ?? 0) + quantity })
      .where(and(eq(schema.agentInventory.agentId, agentId), eq(schema.agentInventory.itemId, itemId)));
  } else {
    await db.insert(schema.agentInventory).values({ agentId, itemId, quantity });
  }
}

export async function setAgentInventoryItem(agentId: string, itemId: string, quantity: number): Promise<void> {
  if (quantity <= 0) {
    await db.delete(schema.agentInventory)
      .where(and(eq(schema.agentInventory.agentId, agentId), eq(schema.agentInventory.itemId, itemId)));
  } else {
    const existing = await db.select()
      .from(schema.agentInventory)
      .where(and(eq(schema.agentInventory.agentId, agentId), eq(schema.agentInventory.itemId, itemId)));

    if (existing.length > 0) {
      await db.update(schema.agentInventory)
        .set({ quantity })
        .where(and(eq(schema.agentInventory.agentId, agentId), eq(schema.agentInventory.itemId, itemId)));
    } else {
      await db.insert(schema.agentInventory).values({ agentId, itemId, quantity });
    }
  }
}

export async function getAgentQuests(agentId: string) {
  return db.select()
    .from(schema.agentQuests)
    .where(eq(schema.agentQuests.agentId, agentId));
}

export async function updateAgentQuest(agentId: string, questId: string, status: string, progress: object): Promise<void> {
  const existing = await db.select()
    .from(schema.agentQuests)
    .where(and(eq(schema.agentQuests.agentId, agentId), eq(schema.agentQuests.questId, questId)));

  if (existing.length > 0) {
    await db.update(schema.agentQuests)
      .set({ status, progress: progress as any })
      .where(and(eq(schema.agentQuests.agentId, agentId), eq(schema.agentQuests.questId, questId)));
  } else {
    await db.insert(schema.agentQuests).values({ agentId, questId, status, progress: progress as any });
  }
}

export async function completeAgentQuest(agentId: string, questId: string): Promise<void> {
  await db.update(schema.agentQuests)
    .set({ status: 'completed', completedAt: new Date() })
    .where(and(eq(schema.agentQuests.agentId, agentId), eq(schema.agentQuests.questId, questId)));
}
