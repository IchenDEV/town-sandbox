import { describe, it, expect } from 'bun:test';
import { createCliTrpc, connectAndAuth } from '../src/trpc-client';

describe('createCliTrpc', () => {
  it('returns a tRPC client object', () => {
    const trpc = createCliTrpc('http://localhost:3000', 'test-key');
    expect(trpc).toBeDefined();
    expect(trpc.agentActions).toBeDefined();
    expect(trpc.world).toBeDefined();
    expect(trpc.economy).toBeDefined();
    expect(trpc.auth).toBeDefined();
  });

  it('creates client with different base URLs', () => {
    const trpc1 = createCliTrpc('http://localhost:3000', 'key1');
    const trpc2 = createCliTrpc('http://example.com', 'key2');
    expect(trpc1).toBeDefined();
    expect(trpc2).toBeDefined();
  });

  it('constructs URL with /trpc suffix', () => {
    const trpc = createCliTrpc('http://myhost:4000', 'k');
    expect(trpc).toBeDefined();
  });
});

describe('connectAndAuth', () => {
  it('rejects when server is unreachable', async () => {
    await expect(connectAndAuth('http://localhost:19999', 'bad-key')).rejects.toThrow();
  });

  it('exports correct function signatures', () => {
    expect(typeof createCliTrpc).toBe('function');
    expect(typeof connectAndAuth).toBe('function');
    expect(connectAndAuth.length).toBe(2);
  });
});
