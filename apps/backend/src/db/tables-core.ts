import { pgTable, serial, varchar, timestamp, integer, decimal, jsonb, index, uniqueIndex } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  userType: varchar('user_type', { length: 32 }).default('user'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const agents = pgTable('agents', {
  id: varchar('id', { length: 64 }).primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  name: varchar('name', { length: 128 }).notNull(),
  balance: decimal('balance', { precision: 15, scale: 2 }).default('100.00'),
  location: varchar('location', { length: 128 }).default('town_square'),
  level: integer('level').default(1),
  experience: integer('experience').default(0),
  reputation: integer('reputation').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => {
  return {
    userIdx: index('idx_agents_user').on(table.userId),
    nameUnique: uniqueIndex('idx_agents_name_unique').on(table.name),
  };
});

export const agentInventory = pgTable('agent_inventory', {
  id: serial('id').primaryKey(),
  agentId: varchar('agent_id', { length: 64 }).references(() => agents.id, { onDelete: 'cascade' }).notNull(),
  itemId: varchar('item_id', { length: 128 }).notNull(),
  quantity: integer('quantity').default(1),
}, (table) => {
  return {
    agentIdx: index('idx_agent_inventory_agent').on(table.agentId),
    agentItemUnique: uniqueIndex('idx_agent_inventory_unique').on(table.agentId, table.itemId),
  };
});

export const agentQuests = pgTable('agent_quests', {
  id: serial('id').primaryKey(),
  agentId: varchar('agent_id', { length: 64 }).references(() => agents.id, { onDelete: 'cascade' }).notNull(),
  questId: varchar('quest_id', { length: 128 }).notNull(),
  status: varchar('status', { length: 32 }).default('active'),
  progress: jsonb('progress').default({}),
  startedAt: timestamp('started_at').defaultNow(),
  completedAt: timestamp('completed_at'),
}, (table) => {
  return {
    agentIdx: index('idx_agent_quests_agent').on(table.agentId),
    agentQuestUnique: uniqueIndex('idx_agent_quests_unique').on(table.agentId, table.questId),
  };
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Agent = typeof agents.$inferSelect;
export type NewAgent = typeof agents.$inferInsert;
export type AgentInventory = typeof agentInventory.$inferSelect;
export type NewAgentInventory = typeof agentInventory.$inferInsert;
export type AgentQuest = typeof agentQuests.$inferSelect;
export type NewAgentQuest = typeof agentQuests.$inferInsert;
