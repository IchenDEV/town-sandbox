import { eq, desc } from 'drizzle-orm';
import * as schema from '../../db/schema';
import { db } from './database-service';

export async function logActivity(agentId: string, agentName: string, action: string, details: object): Promise<void> {
  await db.insert(schema.activityLogs)
    .values({ agentId, agentName, action, details: details as any });
}

export async function getRecentLogs(limit: number = 50) {
  return db.select()
    .from(schema.activityLogs)
    .orderBy(desc(schema.activityLogs.createdAt))
    .limit(limit);
}

export async function getAgentLogs(agentId: string, limit: number = 50) {
  return db.select()
    .from(schema.activityLogs)
    .where(eq(schema.activityLogs.agentId, agentId))
    .orderBy(desc(schema.activityLogs.createdAt))
    .limit(limit);
}
