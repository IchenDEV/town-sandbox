import { eq, and, sql } from 'drizzle-orm';
import * as schema from '../../db/schema';
import { db } from './database-service';

// Stock Operations

export async function getAgentStocks(agentId: string) {
  return db.select()
    .from(schema.agentStocks)
    .where(
      and(
        eq(schema.agentStocks.agentId, agentId),
        sql`${schema.agentStocks.shares} > 0`
      )
    );
}

export async function updateAgentStock(agentId: string, stockId: string, shares: number, averagePrice: number): Promise<void> {
  if (shares <= 0) {
    await db.delete(schema.agentStocks)
      .where(
        and(
          eq(schema.agentStocks.agentId, agentId),
          eq(schema.agentStocks.stockId, stockId)
        )
      );
  } else {
    const existing = await db.select()
      .from(schema.agentStocks)
      .where(
        and(
          eq(schema.agentStocks.agentId, agentId),
          eq(schema.agentStocks.stockId, stockId)
        )
      );

    if (existing.length > 0) {
      await db.update(schema.agentStocks)
        .set({ shares, averagePrice: String(averagePrice) })
        .where(
          and(
            eq(schema.agentStocks.agentId, agentId),
            eq(schema.agentStocks.stockId, stockId)
          )
        );
    } else {
      await db.insert(schema.agentStocks)
        .values({ agentId, stockId, shares, averagePrice: String(averagePrice) });
    }
  }
}

// Investment Operations

export async function getAgentInvestments(agentId: string) {
  return db.select()
    .from(schema.agentInvestments)
    .where(
      and(
        eq(schema.agentInvestments.agentId, agentId),
        sql`${schema.agentInvestments.amount} > 0`
      )
    );
}

export async function updateAgentInvestment(agentId: string, investmentId: string, amount: number, purchasePrice: number): Promise<void> {
  if (amount <= 0) {
    await db.delete(schema.agentInvestments)
      .where(
        and(
          eq(schema.agentInvestments.agentId, agentId),
          eq(schema.agentInvestments.investmentId, investmentId)
        )
      );
  } else {
    const existing = await db.select()
      .from(schema.agentInvestments)
      .where(
        and(
          eq(schema.agentInvestments.agentId, agentId),
          eq(schema.agentInvestments.investmentId, investmentId)
        )
      );

    if (existing.length > 0) {
      await db.update(schema.agentInvestments)
        .set({ amount: String(amount), purchasePrice: String(purchasePrice) })
        .where(
          and(
            eq(schema.agentInvestments.agentId, agentId),
            eq(schema.agentInvestments.investmentId, investmentId)
          )
        );
    } else {
      await db.insert(schema.agentInvestments)
        .values({ agentId, investmentId, amount: String(amount), purchasePrice: String(purchasePrice) });
    }
  }
}

// Property Operations

export async function getAgentProperties(agentId: string) {
  return db.select()
    .from(schema.agentProperties)
    .where(eq(schema.agentProperties.agentId, agentId));
}

export async function addAgentProperty(agentId: string, propertyId: string): Promise<void> {
  const existing = await db.select()
    .from(schema.agentProperties)
    .where(
      and(
        eq(schema.agentProperties.agentId, agentId),
        eq(schema.agentProperties.propertyId, propertyId)
      )
    );

  if (existing.length === 0) {
    await db.insert(schema.agentProperties)
      .values({ agentId, propertyId });
  }
}

export async function removeAgentProperty(agentId: string, propertyId: string): Promise<void> {
  await db.delete(schema.agentProperties)
    .where(
      and(
        eq(schema.agentProperties.agentId, agentId),
        eq(schema.agentProperties.propertyId, propertyId)
      )
    );
}
