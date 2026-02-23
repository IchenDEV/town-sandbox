import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockTrpc = {
  world: {
    getAll: { query: vi.fn() },
    getTime: { query: vi.fn() },
    getActivity: { query: vi.fn() },
    getLocations: { query: vi.fn() },
    getItems: { query: vi.fn() },
    getWorld: { query: vi.fn() },
  },
  agent: {
    getAgents: { query: vi.fn() },
    getAllAgents: { query: vi.fn() },
    getMessages: { query: vi.fn() },
    getAgentInventory: { query: vi.fn() },
    getAgentStocks: { query: vi.fn() },
  },
  auth: {
    register: { mutate: vi.fn() },
    login: { mutate: vi.fn() },
    createAgent: { mutate: vi.fn() },
    getMyAgents: { query: vi.fn() },
    changePassword: { mutate: vi.fn() },
    deleteAgent: { mutate: vi.fn() },
  },
  admin: {
    getInviteCodes: { query: vi.fn() },
    createInviteCode: { mutate: vi.fn() },
    deleteInviteCode: { mutate: vi.fn() },
  },
  economy: {
    getStocks: { query: vi.fn() },
    getStock: { query: vi.fn() },
  },
};

vi.mock('../src/services/trpc', () => ({ trpc: mockTrpc }));

describe('frontend api service (tRPC)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.cookie = 'token=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/';
    document.cookie = 'user=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/';
  });

  it('fetchAllData calls world.getAll', async () => {
    const mockData = { locations: [], items: [], worldTime: {}, weather: {} };
    mockTrpc.world.getAll.query.mockResolvedValueOnce(mockData);

    const { fetchAllData } = await import('../src/services/api');
    const result = await fetchAllData();

    expect(mockTrpc.world.getAll.query).toHaveBeenCalled();
    expect(result).toEqual(mockData);
  });

  it('fetchAgents calls agent.getAgents', async () => {
    mockTrpc.agent.getAgents.query.mockResolvedValueOnce([{ id: 'a1', name: 'A' }]);

    const { fetchAgents } = await import('../src/services/api');
    const result = await fetchAgents();

    expect(mockTrpc.agent.getAgents.query).toHaveBeenCalled();
    expect(result).toEqual([{ id: 'a1', name: 'A' }]);
  });

  it('register calls auth.register.mutate', async () => {
    mockTrpc.auth.register.mutate.mockResolvedValueOnce({ success: true, token: 't1', userType: 'user' });

    const { register } = await import('../src/services/api');
    const result = await register('u@example.com', 'password123', 'INV-1');

    expect(mockTrpc.auth.register.mutate).toHaveBeenCalledWith({
      email: 'u@example.com',
      password: 'password123',
      inviteCode: 'INV-1',
    });
    expect(result.success).toBe(true);
    expect(result.token).toBe('t1');
  });

  it('createAgent calls auth.createAgent.mutate', async () => {
    mockTrpc.auth.createAgent.mutate.mockResolvedValueOnce({
      success: true, agent: { id: 'a1', name: 'A' }, apiKey: 'k1',
    });

    const { createAgent } = await import('../src/services/api');
    const result = await createAgent('A');

    expect(mockTrpc.auth.createAgent.mutate).toHaveBeenCalledWith({ agentName: 'A' });
    expect(result.success).toBe(true);
  });

  it('getMyAgents calls auth.getMyAgents.query', async () => {
    mockTrpc.auth.getMyAgents.query.mockResolvedValueOnce({ success: true, agents: [] });

    const { getMyAgents } = await import('../src/services/api');
    const result = await getMyAgents();

    expect(mockTrpc.auth.getMyAgents.query).toHaveBeenCalled();
    expect(result).toEqual({ success: true, agents: [] });
  });

  it('changePassword calls auth.changePassword.mutate', async () => {
    mockTrpc.auth.changePassword.mutate.mockResolvedValueOnce({ success: true, message: 'OK' });

    const { changePassword } = await import('../src/services/api');
    await changePassword('old123', 'new1234');

    expect(mockTrpc.auth.changePassword.mutate).toHaveBeenCalledWith({
      oldPassword: 'old123',
      newPassword: 'new1234',
    });
  });

  it('handles tRPC errors gracefully', async () => {
    mockTrpc.auth.getMyAgents.query.mockRejectedValueOnce(new Error('Unauthorized'));

    const { getMyAgents } = await import('../src/services/api');
    const result = await getMyAgents();

    expect(result).toEqual({ success: false, message: 'Unauthorized' });
  });
});
