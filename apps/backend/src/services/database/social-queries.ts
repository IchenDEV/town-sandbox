import { eq, and, or, desc } from 'drizzle-orm';
import * as schema from '../../db/schema';
import { db } from './database-service';

// Social Relations

export async function getSocialRelations(agentId: string) {
  return db.select()
    .from(schema.socialRelations)
    .where(
      or(
        eq(schema.socialRelations.agentId, agentId),
        eq(schema.socialRelations.targetAgentId, agentId)
      )
    );
}

export async function addSocialRelation(agentId: string, targetAgentId: string, relationType: string): Promise<void> {
  const existing = await db.select()
    .from(schema.socialRelations)
    .where(
      and(
        eq(schema.socialRelations.agentId, agentId),
        eq(schema.socialRelations.targetAgentId, targetAgentId),
        eq(schema.socialRelations.relationType, relationType)
      )
    );

  if (existing.length === 0) {
    await db.insert(schema.socialRelations)
      .values({ agentId, targetAgentId, relationType });
  }
}

export async function removeSocialRelation(agentId: string, targetAgentId: string, relationType: string): Promise<void> {
  await db.delete(schema.socialRelations)
    .where(
      and(
        eq(schema.socialRelations.agentId, agentId),
        eq(schema.socialRelations.targetAgentId, targetAgentId),
        eq(schema.socialRelations.relationType, relationType)
      )
    );
}

// Messages

export async function saveMessage(senderId: string, receiverId: string | null, content: string): Promise<number> {
  const result = await db.insert(schema.messages)
    .values({ senderId, receiverId: receiverId || null, content })
    .returning({ id: schema.messages.id });
  return result[0].id;
}

export async function getAllMessages(limit: number = 100) {
  return db.select()
    .from(schema.messages)
    .orderBy(desc(schema.messages.createdAt))
    .limit(limit);
}

export async function getMessages(agentId: string, limit: number = 50) {
  return db.select()
    .from(schema.messages)
    .where(
      or(
        eq(schema.messages.senderId, agentId),
        eq(schema.messages.receiverId, agentId)
      )
    )
    .orderBy(desc(schema.messages.createdAt))
    .limit(limit);
}

export async function getConversation(agentId1: string, agentId2: string, limit: number = 50) {
  return db.select()
    .from(schema.messages)
    .where(
      or(
        and(
          eq(schema.messages.senderId, agentId1),
          eq(schema.messages.receiverId, agentId2)
        ),
        and(
          eq(schema.messages.senderId, agentId2),
          eq(schema.messages.receiverId, agentId1)
        )
      )
    )
    .orderBy(desc(schema.messages.createdAt))
    .limit(limit);
}

// Friend Requests

export async function sendFriendRequest(fromAgentId: string, toAgentId: string): Promise<void> {
  const existing = await db.select()
    .from(schema.friendRequests)
    .where(
      and(
        eq(schema.friendRequests.fromAgentId, fromAgentId),
        eq(schema.friendRequests.toAgentId, toAgentId)
      )
    );

  if (existing.length === 0) {
    await db.insert(schema.friendRequests)
      .values({ fromAgentId, toAgentId });
  }
}

export async function getFriendRequests(agentId: string) {
  return db.select()
    .from(schema.friendRequests)
    .where(
      and(
        eq(schema.friendRequests.toAgentId, agentId),
        eq(schema.friendRequests.status, 'pending')
      )
    )
    .orderBy(desc(schema.friendRequests.createdAt));
}

export async function acceptFriendRequest(requestId: number): Promise<void> {
  const result = await db.select()
    .from(schema.friendRequests)
    .where(eq(schema.friendRequests.id, requestId));

  if (result.length === 0) return;
  const { fromAgentId, toAgentId } = result[0];

  await db.update(schema.friendRequests)
    .set({ status: 'accepted', resolvedAt: new Date() })
    .where(eq(schema.friendRequests.id, requestId));

  await addSocialRelation(fromAgentId, toAgentId, 'friend');
  await addSocialRelation(toAgentId, fromAgentId, 'friend');
}

export async function rejectFriendRequest(requestId: number): Promise<void> {
  await db.update(schema.friendRequests)
    .set({ status: 'rejected', resolvedAt: new Date() })
    .where(eq(schema.friendRequests.id, requestId));
}
