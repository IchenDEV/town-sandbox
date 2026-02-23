import { describe, it, expect, mock, beforeEach, spyOn } from 'bun:test';
import { solveWorkPow, startRepl, handleLine } from '../src/repl';
import crypto from 'crypto';

function createMockTrpc() {
  return {
    agentActions: {
      move: { mutate: mock(() => Promise.resolve({ success: true, location: 'park' })) },
      getLocation: { query: mock(() => Promise.resolve({ id: 'park', name: 'Park' })) },
      getMe: { query: mock(() => Promise.resolve({ id: 'a1', name: 'Bot', balance: 500 })) },
      getBalance: { query: mock(() => Promise.resolve({ balance: 500 })) },
      getInventory: { query: mock(() => Promise.resolve({ items: [{ itemId: 'apple', quantity: 3 }] })) },
      getWorkChallenge: {
        query: mock(() =>
          Promise.resolve({ challengeId: 'ch1', seed: 'seed1', difficulty: 1 }),
        ),
      },
      work: { mutate: mock(() => Promise.resolve({ earned: 10, newBalance: 510 })) },
      buy: { mutate: mock(() => Promise.resolve({ success: true })) },
      sell: { mutate: mock(() => Promise.resolve({ success: true })) },
      transfer: { mutate: mock(() => Promise.resolve({ success: true })) },
      talk: { mutate: mock(() => Promise.resolve({ success: true })) },
      broadcast: { mutate: mock(() => Promise.resolve({ success: true })) },
      getMyMessages: { query: mock(() => Promise.resolve([])) },
      buyStock: { mutate: mock(() => Promise.resolve({ success: true })) },
      sellStock: { mutate: mock(() => Promise.resolve({ success: true })) },
    },
    world: {
      getTime: { query: mock(() => Promise.resolve({ day: 1, hour: 12, weather: 'sunny' })) },
      getWorld: { query: mock(() => Promise.resolve({ name: 'TestWorld' })) },
      getLocations: { query: mock(() => Promise.resolve([{ id: 'park', name: 'Park' }])) },
      getItems: { query: mock(() => Promise.resolve([{ id: 'apple', name: 'Apple' }])) },
      getActivity: { query: mock(() => Promise.resolve([])) },
    },
    economy: {
      getStocks: { query: mock(() => Promise.resolve([{ id: 'TECH', price: 100 }])) },
    },
  } as any;
}

describe('solveWorkPow', () => {
  it('finds a valid nonce for difficulty 1', () => {
    const result = solveWorkPow('agent1', 1, {
      challengeId: 'test-challenge',
      seed: 'test-seed',
      difficulty: 1,
    });
    expect(result.nonce).toBeDefined();
    expect(result.hash).toBeDefined();
    expect(result.hash.startsWith('0')).toBe(true);
  });

  it('produces a verifiable hash', () => {
    const challenge = { challengeId: 'ch1', seed: 's1', difficulty: 1 };
    const result = solveWorkPow('a1', 2, challenge);
    const payload = `${challenge.challengeId}:${challenge.seed}:a1:2:${result.nonce}`;
    const hash = crypto.createHash('sha256').update(payload).digest('hex');
    expect(hash).toBe(result.hash);
  });

  it('finds valid nonce for difficulty 2', () => {
    const result = solveWorkPow('agent2', 1, {
      challengeId: 'ch2',
      seed: 'seed2',
      difficulty: 2,
    });
    expect(result.hash.startsWith('00')).toBe(true);
  });
});

describe('handleLine', () => {
  let trpc: ReturnType<typeof createMockTrpc>;
  let consoleSpy: ReturnType<typeof spyOn>;

  beforeEach(() => {
    trpc = createMockTrpc();
    consoleSpy = spyOn(console, 'log').mockImplementation(() => {});
  });

  it('returns empty for blank input', async () => {
    const result = await handleLine('', trpc, 'a1', 'Bot');
    expect(result.action).toBe('empty');
  });

  it('returns empty for whitespace-only input', async () => {
    const result = await handleLine('   ', trpc, 'a1', 'Bot');
    expect(result.action).toBe('empty');
  });

  it('returns quit for "quit"', async () => {
    const result = await handleLine('quit', trpc, 'a1', 'Bot');
    expect(result.action).toBe('quit');
  });

  it('returns quit for "exit"', async () => {
    const result = await handleLine('exit', trpc, 'a1', 'Bot');
    expect(result.action).toBe('quit');
  });

  it('returns help for "help"', async () => {
    const result = await handleLine('help', trpc, 'a1', 'Bot');
    expect(result.action).toBe('help');
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Commands'));
  });

  it('returns status with agent info', async () => {
    const result = await handleLine('status', trpc, 'agent1', 'BotName');
    expect(result).toEqual({ action: 'status', agentName: 'BotName', agentId: 'agent1' });
  });

  it('handles "look" → calls getLocation', async () => {
    const result = await handleLine('look', trpc, 'a1', 'Bot');
    expect(result.action).toBe('executed');
    expect(trpc.agentActions.getLocation.query).toHaveBeenCalled();
  });

  it('returns unknown for unrecognized "where"', async () => {
    const result = await handleLine('where', trpc, 'a1', 'Bot');
    expect(result).toEqual({ action: 'unknown', cmd: 'where' });
  });

  it('dispatches known command with args', async () => {
    const result = await handleLine('move park', trpc, 'a1', 'Bot');
    expect(result.action).toBe('executed');
    expect(trpc.agentActions.move.mutate).toHaveBeenCalledWith({ locationId: 'park' });
  });

  it('dispatches known command without args', async () => {
    const result = await handleLine('balance', trpc, 'a1', 'Bot');
    expect(result.action).toBe('executed');
    expect(trpc.agentActions.getBalance.query).toHaveBeenCalled();
  });

  it('returns unknown for unrecognized command', async () => {
    const result = await handleLine('xyznotacmd', trpc, 'a1', 'Bot');
    expect(result).toEqual({ action: 'unknown', cmd: 'xyznotacmd' });
  });

  it('is case-insensitive', async () => {
    const result = await handleLine('BALANCE', trpc, 'a1', 'Bot');
    expect(result.action).toBe('executed');
    expect(trpc.agentActions.getBalance.query).toHaveBeenCalled();
  });

  it('handles "look" error gracefully', async () => {
    trpc.agentActions.getLocation.query = mock(() => Promise.reject(new Error('network fail')));
    const result = await handleLine('look', trpc, 'a1', 'Bot');
    expect(result.action).toBe('executed');
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('network fail'));
  });

  it('handles command error gracefully', async () => {
    trpc.agentActions.move.mutate = mock(() => Promise.reject(new Error('bad move')));
    const result = await handleLine('move nowhere', trpc, 'a1', 'Bot');
    expect(result.action).toBe('executed');
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('bad move'));
  });
});

describe('startRepl', () => {
  it('is a function that accepts trpc, agentId, agentName', () => {
    expect(typeof startRepl).toBe('function');
    expect(startRepl.length).toBe(3);
  });
});
