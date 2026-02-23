import { eq, desc } from 'drizzle-orm';
import * as schema from '../../db/schema';
import { db } from './database-service';

export async function createAgent(agentId: string, name: string, userId?: number): Promise<void> {
  await db.insert(schema.agents)
    .values({
      id: agentId,
      name,
      userId: userId ?? null,
      balance: '100.00',
      location: 'town_square',
      level: 1,
      experience: 0,
      reputation: 0,
    });
}

export async function getAgent(agentId: string) {
  const result = await db.select()
    .from(schema.agents)
    .where(eq(schema.agents.id, agentId));
  return result[0];
}

export async function getAllAgents() {
  return db.select()
    .from(schema.agents)
    .orderBy(desc(schema.agents.createdAt));
}

export async function getAgentByName(name: string) {
  const result = await db.select()
    .from(schema.agents)
    .where(eq(schema.agents.name, name));
  return result[0] || null;
}

export async function getAgentsByUser(userId: number) {
  return db.select()
    .from(schema.agents)
    .where(eq(schema.agents.userId, userId));
}

export async function updateAgent(agentId: string, updates: Record<string, unknown>): Promise<void> {
  const updateData: Record<string, unknown> = { ...updates };
  if (updateData.balance !== undefined) {
    updateData.balance = String(updateData.balance);
  }
  await db.update(schema.agents)
    .set({ ...updateData, updatedAt: new Date() })
    .where(eq(schema.agents.id, agentId));
}

export async function deleteAgent(agentId: string): Promise<void> {
  await db.delete(schema.agents)
    .where(eq(schema.agents.id, agentId));
}
