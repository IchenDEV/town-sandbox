import type { Context as HonoContext } from 'hono';
import { verify } from 'hono/jwt';
import { JWT_SECRET } from '../web/middleware/jwt';
import { findApiKey, loadAgent } from '../models';
import { virtualAgentManager } from '../services/agent/virtual-agent-manager';

export interface TRPCContext {
  user: { userId: number; email: string } | null;
  agent: { id: string; name: string; balance: number; location: string; level?: number; experience?: number; reputation?: number } | null;
  isAdmin: boolean;
}

export async function createContext(c: HonoContext): Promise<TRPCContext> {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { user: null, agent: null, isAdmin: false };
  }

  const token = authHeader.slice(7);

  // Try API key auth first (starts with ts_ or similar)
  const keyData = await findApiKey(token);
  if (keyData) {
    const agent = await loadAgent(keyData.agentId);
    if (agent) {
      virtualAgentManager.touchVirtualAgent({
        id: agent.id,
        name: agent.name,
        location: agent.location || 'town_square',
        balance: agent.balance,
      });
      return { user: null, agent, isAdmin: false };
    }
  }

  // Try JWT auth
  try {
    const payload = await verify(token, JWT_SECRET, 'HS256') as unknown as { userId: number; email: string };
    const { getUserById } = await import('../services/database');
    const dbUser = await getUserById(payload.userId);
    const isAdmin = dbUser?.userType === 'admin';
    return { user: { userId: payload.userId, email: payload.email }, agent: null, isAdmin };
  } catch {
    return { user: null, agent: null, isAdmin: false };
  }
}
