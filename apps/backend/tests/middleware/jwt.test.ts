import { describe, test, expect } from 'bun:test';
import { Hono } from 'hono';
import { signToken, JWT_SECRET, jwtAuth } from '../../src/web/middleware/jwt';
import { verify } from 'hono/jwt';

describe('JWT signToken', () => {
  test('signToken returns a string with 3 parts', async () => {
    const token = await signToken(1, 'test@example.com');
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3);
  });

  test('signToken produces verifiable token with correct payload', async () => {
    const token = await signToken(42, 'user@test.com');
    const payload = await verify(token, JWT_SECRET, 'HS256');
    expect(payload.userId).toBe(42);
    expect(payload.email).toBe('user@test.com');
  });

  test('token has correct expiry (24h = 86400s)', async () => {
    const token = await signToken(1, 'test@test.com');
    const payload = await verify(token, JWT_SECRET, 'HS256') as any;
    expect(payload.exp - payload.iat).toBe(86400);
  });

  test('different inputs produce different tokens', async () => {
    const token1 = await signToken(1, 'a@a.com');
    const token2 = await signToken(2, 'b@b.com');
    expect(token1).not.toBe(token2);
  });
});

describe('jwtAuth middleware', () => {
  const app = new Hono();
  app.use('/protected', jwtAuth);
  app.get('/protected', (c) =>
    c.json({ userId: c.get('userId' as any), email: c.get('email' as any) })
  );

  test('returns 401 when no Authorization header', async () => {
    const res = await app.request('/protected');
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toContain('Authorization token required');
  });

  test('returns 401 when Authorization header has no Bearer prefix', async () => {
    const res = await app.request('/protected', {
      headers: { Authorization: 'Basic abc123' },
    });
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toContain('Authorization token required');
  });

  test('returns 401 when Bearer token is invalid', async () => {
    const res = await app.request('/protected', {
      headers: { Authorization: 'Bearer invalid.token.here' },
    });
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toContain('Invalid or expired token');
  });

  test('calls next and sets userId/email when token is valid', async () => {
    const token = await signToken(99, 'valid@test.com');
    const res = await app.request('/protected', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.userId).toBe(99);
    expect(body.email).toBe('valid@test.com');
  });
});
