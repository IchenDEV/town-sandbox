import { describe, test, expect, beforeEach, afterEach, spyOn } from 'bun:test';

// The class is not exported, only the singleton. We'll import the module fresh
// by using the singleton but resetting its state between tests via touching/clearing.
// Actually, we can access the class through the module and create new instances
// by extracting the constructor pattern.

// Since the class is not exported, we test through the singleton and manage state carefully.
import { virtualAgentManager } from '../../../src/services/agent/virtual-agent-manager';

describe('VirtualAgentManager', () => {
  // We'll use unique agent IDs per test to avoid cross-contamination
  const makeAgent = (id: string) => ({
    id,
    name: `Agent ${id}`,
    location: 'Town Square',
    balance: 100,
  });

  test('touchVirtualAgent adds agent to connected list', () => {
    const agent = makeAgent('vam-test-1');
    virtualAgentManager.touchVirtualAgent(agent);
    const connected = virtualAgentManager.getConnectedAgents();
    const found = connected.find((a) => a.id === 'vam-test-1');
    expect(found).toBeDefined();
    expect(found!.name).toBe('Agent vam-test-1');
    expect(found!.location).toBe('Town Square');
  });

  test('updateAgentLocation changes location', () => {
    const agent = makeAgent('vam-test-2');
    virtualAgentManager.touchVirtualAgent(agent);
    virtualAgentManager.updateAgentLocation('vam-test-2', 'Library');
    const connected = virtualAgentManager.getConnectedAgents();
    const found = connected.find((a) => a.id === 'vam-test-2');
    expect(found!.location).toBe('Library');
  });

  test('isAgentOnline returns true for recently touched agent', () => {
    const agent = makeAgent('vam-test-3');
    virtualAgentManager.touchVirtualAgent(agent);
    expect(virtualAgentManager.isAgentOnline('vam-test-3')).toBe(true);
  });

  test('isAgentOnline returns false for unknown agent', () => {
    expect(virtualAgentManager.isAgentOnline('vam-nonexistent')).toBe(false);
  });

  test('isAgentOnline returns false for expired agent', () => {
    const agent = makeAgent('vam-test-4');
    virtualAgentManager.touchVirtualAgent(agent);

    // Mock Date.now to simulate time passing beyond TTL (60s)
    const realNow = Date.now;
    const futureTime = Date.now() + 120000; // 2 minutes in the future
    Date.now = () => futureTime;

    try {
      expect(virtualAgentManager.isAgentOnline('vam-test-4')).toBe(false);
    } finally {
      Date.now = realNow;
    }
  });

  test('getConnectedAgents filters expired agents', () => {
    const agent = makeAgent('vam-test-5');
    virtualAgentManager.touchVirtualAgent(agent);

    // Mock Date.now to simulate time passing beyond TTL
    const realNow = Date.now;
    const futureTime = Date.now() + 120000;
    Date.now = () => futureTime;

    try {
      const connected = virtualAgentManager.getConnectedAgents();
      const found = connected.find((a) => a.id === 'vam-test-5');
      expect(found).toBeUndefined();
    } finally {
      Date.now = realNow;
    }
  });
});
