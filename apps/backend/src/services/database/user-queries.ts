import { eq, sql } from 'drizzle-orm';
import * as schema from '../../db/schema';
import { db } from './database-service';

export async function getUserCount(): Promise<number> {
  const result = await db.select({ count: sql<number>`count(*)` }).from(schema.users);
  return Number(result[0].count);
}

export async function createUser(email: string, passwordHash: string, userType: string = 'user'): Promise<number> {
  const result = await db.insert(schema.users)
    .values({ email, passwordHash, userType })
    .returning({ id: schema.users.id });
  return result[0].id;
}

export async function updateUserPassword(userId: number, passwordHash: string): Promise<void> {
  await db.update(schema.users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(schema.users.id, userId));
}

export async function getUserByEmail(email: string) {
  const result = await db.select()
    .from(schema.users)
    .where(eq(schema.users.email, email));
  return result[0];
}

export async function getUserById(id: number) {
  const result = await db.select({
    id: schema.users.id,
    email: schema.users.email,
    passwordHash: schema.users.passwordHash,
    userType: schema.users.userType,
    createdAt: schema.users.createdAt,
    updatedAt: schema.users.updatedAt,
  })
    .from(schema.users)
    .where(eq(schema.users.id, id));
  return result[0];
}
