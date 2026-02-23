import { sign, verify } from 'hono/jwt';
import type { Context, Next } from 'hono';
import config from '../../config/index.js';

export const JWT_SECRET = config.jwtSecret;

if (config.nodeEnv === 'production' && JWT_SECRET === 'town-sandbox-secret') {
  throw new Error('JWT_SECRET must be set in production');
}

export interface JwtPayload {
  userId: number;
  email: string;
  iat: number;
  exp: number;
}

export async function signToken(userId: number, email: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return sign(
    { userId, email, iat: now, exp: now + 86400 },
    JWT_SECRET,
    'HS256'
  );
}

export async function jwtAuth(c: Context, next: Next) {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Authorization token required' }, 401);
  }

  const token = authHeader.slice(7);
  try {
    const payload = await verify(token, JWT_SECRET, 'HS256');

    // Validate payload structure
    if (
      typeof payload !== 'object' ||
      payload === null ||
      typeof payload.userId !== 'number' ||
      typeof payload.email !== 'string'
    ) {
      return c.json({ error: 'Invalid token payload' }, 401);
    }

    const { userId, email } = payload as unknown as JwtPayload;
    c.set('userId' as any, userId);
    c.set('email' as any, email);
    await next();
  } catch {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }
}
