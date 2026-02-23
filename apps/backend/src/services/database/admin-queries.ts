import { eq, and, desc, sql } from 'drizzle-orm';
import * as schema from '../../db/schema';
import { db } from './database-service';

// Invite Code Operations

export async function createInviteCode(code: string, maxUses: number, createdBy?: number, expiresAt?: Date): Promise<void> {
  await db.insert(schema.inviteCodes)
    .values({ code, maxUses, createdBy: createdBy ?? null, expiresAt: expiresAt ?? null });
}

export async function validateInviteCode(code: string): Promise<boolean> {
  const result = await db.select()
    .from(schema.inviteCodes)
    .where(eq(schema.inviteCodes.code, code))
    .limit(1);

  if (result.length === 0) return false;
  const invite = result[0];

  if (invite.expiresAt && invite.expiresAt < new Date()) return false;
  if ((invite.usedCount ?? 0) >= (invite.maxUses ?? 1)) return false;

  return true;
}

export async function useInviteCode(code: string): Promise<void> {
  await db.update(schema.inviteCodes)
    .set({ usedCount: sql`${schema.inviteCodes.usedCount} + 1` })
    .where(eq(schema.inviteCodes.code, code));
}

export async function getInviteCodes() {
  return db.select().from(schema.inviteCodes).orderBy(desc(schema.inviteCodes.createdAt));
}

export async function deleteInviteCode(code: string): Promise<void> {
  await db.delete(schema.inviteCodes)
    .where(eq(schema.inviteCodes.code, code));
}

// API Key Operations

export async function createApiKey(key: string, userId: number, agentId: string, agentName: string): Promise<void> {
  await db.insert(schema.apiKeys)
    .values({ key, userId, agentId, agentName });
}

export async function getApiKey(key: string) {
  const result = await db.select()
    .from(schema.apiKeys)
    .where(
      and(
        eq(schema.apiKeys.key, key),
        eq(schema.apiKeys.isActive, true)
      )
    );
  return result[0];
}

export async function getApiKeysByUser(userId: number) {
  const result = await db.select()
    .from(schema.apiKeys)
    .where(eq(schema.apiKeys.userId, userId));
  return result;
}

export async function deactivateApiKey(key: string): Promise<void> {
  await db.update(schema.apiKeys)
    .set({ isActive: false })
    .where(eq(schema.apiKeys.key, key));
}

export async function deleteApiKey(key: string): Promise<void> {
  await db.delete(schema.apiKeys)
    .where(eq(schema.apiKeys.key, key));
}
