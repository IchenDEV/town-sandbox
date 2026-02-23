import { pgTable, serial, varchar, timestamp, text, jsonb, index, uniqueIndex } from 'drizzle-orm/pg-core';
import { agents } from './tables-core';

export const socialRelations = pgTable('social_relations', {
  id: serial('id').primaryKey(),
  agentId: varchar('agent_id', { length: 64 }).references(() => agents.id, { onDelete: 'cascade' }).notNull(),
  targetAgentId: varchar('target_agent_id', { length: 64 }).references(() => agents.id, { onDelete: 'cascade' }).notNull(),
  relationType: varchar('relation_type', { length: 32 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => {
  return {
    agentIdx: index('idx_social_relations_agent').on(table.agentId),
    relationUnique: uniqueIndex('idx_social_relations_unique').on(table.agentId, table.targetAgentId, table.relationType),
  };
});

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  senderId: varchar('sender_id', { length: 64 }).references(() => agents.id, { onDelete: 'set null' }),
  receiverId: varchar('receiver_id', { length: 64 }).references(() => agents.id, { onDelete: 'set null' }),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => {
  return {
    senderIdx: index('idx_messages_sender').on(table.senderId),
    receiverIdx: index('idx_messages_receiver').on(table.receiverId),
  };
});

export const friendRequests = pgTable('friend_requests', {
  id: serial('id').primaryKey(),
  fromAgentId: varchar('from_agent_id', { length: 64 }).references(() => agents.id, { onDelete: 'cascade' }).notNull(),
  toAgentId: varchar('to_agent_id', { length: 64 }).references(() => agents.id, { onDelete: 'cascade' }).notNull(),
  status: varchar('status', { length: 32 }).default('pending'),
  createdAt: timestamp('created_at').defaultNow(),
  resolvedAt: timestamp('resolved_at'),
}, (table) => {
  return {
    fromIdx: index('idx_friend_requests_from').on(table.fromAgentId),
    toIdx: index('idx_friend_requests_to').on(table.toAgentId),
    fromToUnique: uniqueIndex('idx_friend_requests_unique').on(table.fromAgentId, table.toAgentId),
  };
});

export const activityLogs = pgTable('activity_logs', {
  id: serial('id').primaryKey(),
  agentId: varchar('agent_id', { length: 64 }),
  agentName: varchar('agent_name', { length: 128 }),
  action: varchar('action', { length: 128 }).notNull(),
  details: jsonb('details').default({}),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => {
  return {
    agentIdx: index('idx_activity_logs_agent').on(table.agentId),
    createdIdx: index('idx_activity_logs_created').on(table.createdAt),
  };
});

export type SocialRelation = typeof socialRelations.$inferSelect;
export type NewSocialRelation = typeof socialRelations.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;
export type FriendRequest = typeof friendRequests.$inferSelect;
export type NewFriendRequest = typeof friendRequests.$inferInsert;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type NewActivityLog = typeof activityLogs.$inferInsert;
