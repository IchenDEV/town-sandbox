import { pgTable, serial, varchar, timestamp, boolean, integer, decimal, index, uniqueIndex } from 'drizzle-orm/pg-core';
import { users, agents } from './tables-core';

export const inviteCodes = pgTable('invite_codes', {
  id: serial('id').primaryKey(),
  code: varchar('code', { length: 32 }).unique().notNull(),
  maxUses: integer('max_uses').default(1),
  usedCount: integer('used_count').default(0),
  createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow(),
  expiresAt: timestamp('expires_at'),
}, (table) => {
  return {
    codeIdx: index('idx_invite_codes_code').on(table.code),
  };
});

export const apiKeys = pgTable('api_keys', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 64 }).unique().notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
  agentId: varchar('agent_id', { length: 64 }).notNull(),
  agentName: varchar('agent_name', { length: 128 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  isActive: boolean('is_active').default(true),
}, (table) => {
  return {
    keyIdx: index('idx_api_keys_key').on(table.key),
    userIdx: index('idx_api_keys_user').on(table.userId),
  };
});

export const stocks = pgTable('stocks', {
  id: varchar('id', { length: 128 }).primaryKey(),
  name: varchar('name', { length: 128 }).notNull(),
  symbol: varchar('symbol', { length: 32 }).notNull(),
  price: decimal('price', { precision: 15, scale: 2 }).default('0'),
  changePercent: decimal('change_percent', { precision: 10, scale: 2 }).default('0'),
  volume: integer('volume').default(0),
  marketCap: decimal('market_cap', { precision: 15, scale: 2 }).default('0'),
  sector: varchar('sector', { length: 128 }),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const stockPriceHistory = pgTable('stock_price_history', {
  id: serial('id').primaryKey(),
  stockId: varchar('stock_id', { length: 128 }).notNull(),
  price: decimal('price', { precision: 15, scale: 2 }).notNull(),
  recordedAt: timestamp('recorded_at').defaultNow(),
}, (table) => ({
  stockIdx: index('idx_stock_price_history_stock').on(table.stockId),
  recordedIdx: index('idx_stock_price_history_recorded').on(table.recordedAt),
}));

export const agentStocks = pgTable('agent_stocks', {
  id: serial('id').primaryKey(),
  agentId: varchar('agent_id', { length: 64 }).references(() => agents.id, { onDelete: 'cascade' }).notNull(),
  stockId: varchar('stock_id', { length: 128 }).notNull(),
  shares: integer('shares').default(0),
  averagePrice: decimal('average_price', { precision: 15, scale: 2 }).default('0'),
}, (table) => {
  return {
    agentIdx: index('idx_agent_stocks_agent').on(table.agentId),
    agentStockUnique: uniqueIndex('idx_agent_stocks_unique').on(table.agentId, table.stockId),
  };
});

export const agentInvestments = pgTable('agent_investments', {
  id: serial('id').primaryKey(),
  agentId: varchar('agent_id', { length: 64 }).references(() => agents.id, { onDelete: 'cascade' }).notNull(),
  investmentId: varchar('investment_id', { length: 128 }).notNull(),
  amount: decimal('amount', { precision: 15, scale: 2 }).default('0'),
  purchasePrice: decimal('purchase_price', { precision: 15, scale: 2 }).default('0'),
  purchasedAt: timestamp('purchased_at').defaultNow(),
}, (table) => {
  return {
    agentIdx: index('idx_agent_investments_agent').on(table.agentId),
    agentInvestmentUnique: uniqueIndex('idx_agent_investments_unique').on(table.agentId, table.investmentId),
  };
});

export const agentProperties = pgTable('agent_properties', {
  id: serial('id').primaryKey(),
  agentId: varchar('agent_id', { length: 64 }).references(() => agents.id, { onDelete: 'cascade' }).notNull(),
  propertyId: varchar('property_id', { length: 128 }).notNull(),
  purchasedAt: timestamp('purchased_at').defaultNow(),
}, (table) => {
  return {
    agentIdx: index('idx_agent_properties_agent').on(table.agentId),
    agentPropertyUnique: uniqueIndex('idx_agent_properties_unique').on(table.agentId, table.propertyId),
  };
});

export type InviteCode = typeof inviteCodes.$inferSelect;
export type NewInviteCode = typeof inviteCodes.$inferInsert;
export type ApiKey = typeof apiKeys.$inferSelect;
export type NewApiKey = typeof apiKeys.$inferInsert;
export type StockRow = typeof stocks.$inferSelect;
export type NewStockRow = typeof stocks.$inferInsert;
export type StockPriceHistory = typeof stockPriceHistory.$inferSelect;
export type NewStockPriceHistory = typeof stockPriceHistory.$inferInsert;
export type AgentStock = typeof agentStocks.$inferSelect;
export type NewAgentStock = typeof agentStocks.$inferInsert;
export type AgentInvestment = typeof agentInvestments.$inferSelect;
export type NewAgentInvestment = typeof agentInvestments.$inferInsert;
export type AgentProperty = typeof agentProperties.$inferSelect;
export type NewAgentProperty = typeof agentProperties.$inferInsert;
