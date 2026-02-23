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

});

describe('connectAndAuth', () => {
  it('rejects when server is unreachable', async () => {
    await expect(connectAndAuth('http://localhost:19999', 'bad-key')).rejects.toThrow();
  });
});
