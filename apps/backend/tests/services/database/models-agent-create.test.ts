import { describe, test, expect, mock, beforeEach, afterEach, beforeAll } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';
import type { Agent } from '../../../src/types';

const DATA_DIR = path.join(__dirname, '..', '..', '..', 'data');
const AGENTS_DIR = path.join(DATA_DIR, 'agents');
const BACKUP_DIR = path.join(DATA_DIR, 'backup');
const BACKUP_AGENTS_DIR = path.join(BACKUP_DIR, 'agents');

const mockDbGetAgent = mock(() => Promise.resolve(null));
const mockDbUpdateAgent = mock(() => Promise.resolve());
const mockGetAgentInventory = mock(() => Promise.resolve([]));
const mockGetAgentQuests = mock(() => Promise.resolve([]));
const mockUpdateAgentInventory = mock(() => Promise.resolve());
const mockSetAgentInventoryItem = mock(() => Promise.resolve());
const mockUpdateAgentQuest = mock(() => Promise.resolve());
const mockDbCreateAgent = mock(() => Promise.resolve());

mock.module('../../../src/services/database', () => {
  const noop = () => Promise.resolve();
  return {
    getAgent: mockDbGetAgent,
    updateAgent: mockDbUpdateAgent,
    getAgentInventory: mockGetAgentInventory,
    getAgentQuests: mockGetAgentQuests,
    updateAgentInventory: mockUpdateAgentInventory,
    setAgentInventoryItem: mockSetAgentInventoryItem,
    updateAgentQuest: mockUpdateAgentQuest,
    createAgent: mockDbCreateAgent,
    saveMessage: noop,
    getAllMessages: () => Promise.resolve([]),
    getApiKey: () => Promise.resolve(null),
  };
});

mock.module('../../../src/utils/logger', () => {
  return {
    logger: {
      info: mock(() => {}),
      warn: mock(() => {}),
      error: mock(() => {}),
      debug: mock(() => {}),
    }
  };
});

import { createAgent, getOrCreateAgent } from '../../../src/models';

beforeAll(() => {
  if (fs.existsSync(AGENTS_DIR)) {
    const files = fs.readdirSync(AGENTS_DIR);
    for (const file of files) {
      const filePath = path.join(AGENTS_DIR, file);
      const stat = fs.statSync(filePath);
      if (stat.isFile() && file.endsWith('.json')) {
        fs.unlinkSync(filePath);
      }
    }
  }
});

function backupDataFiles() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
  if (fs.existsSync(AGENTS_DIR)) {
    if (!fs.existsSync(BACKUP_AGENTS_DIR)) {
      fs.mkdirSync(BACKUP_AGENTS_DIR, { recursive: true });
    }
    const files = fs.readdirSync(AGENTS_DIR);
    for (const file of files) {
      const srcPath = path.join(AGENTS_DIR, file);
      const destPath = path.join(BACKUP_AGENTS_DIR, file);
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function restoreDataFiles() {
  if (fs.existsSync(BACKUP_AGENTS_DIR)) {
    if (!fs.existsSync(AGENTS_DIR)) {
      fs.mkdirSync(AGENTS_DIR, { recursive: true });
    }
    const files = fs.readdirSync(BACKUP_AGENTS_DIR);
    for (const file of files) {
      const srcPath = path.join(BACKUP_AGENTS_DIR, file);
      const destPath = path.join(AGENTS_DIR, file);
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function cleanDataFiles() {
  if (fs.existsSync(AGENTS_DIR)) {
    const files = fs.readdirSync(AGENTS_DIR);
    for (const file of files) {
      const filePath = path.join(AGENTS_DIR, file);
      const stat = fs.statSync(filePath);
      if (stat.isFile() && file.endsWith('.json')) {
        fs.unlinkSync(filePath);
      }
    }
  }
}

describe('Models - Agent Create & getOrCreate', () => {
  const testAgentId = 'test-agent-123';
  const testAgentFile = path.join(AGENTS_DIR, `${testAgentId}.json`);

  beforeEach(() => {
    backupDataFiles();
    if (!fs.existsSync(AGENTS_DIR)) {
      fs.mkdirSync(AGENTS_DIR, { recursive: true });
    }
    cleanDataFiles();
    if (fs.existsSync(testAgentFile)) {
      fs.unlinkSync(testAgentFile);
    }
    mockDbGetAgent.mockClear();
    mockDbUpdateAgent.mockClear();
    mockGetAgentInventory.mockClear();
    mockGetAgentQuests.mockClear();
  });

  afterEach(() => {
    if (fs.existsSync(testAgentFile)) {
      fs.unlinkSync(testAgentFile);
    }
    restoreDataFiles();
  });

  test('createAgent creates new agent with default values', async () => {
    mockDbCreateAgent.mockResolvedValue(undefined);

    const agent = await createAgent(testAgentId, 'New Test Agent');

    expect(agent).toBeDefined();
    expect(agent.id).toBe(testAgentId);
    expect(agent.name).toBe('New Test Agent');
    expect(agent.balance).toBe(100);
    expect(agent.location).toBe('town_square');
    expect(agent.level).toBe(1);
    expect(agent.experience).toBe(0);
    expect(agent.reputation).toBe(0);
    expect(agent.inventory).toEqual({ items: {} });
    expect(agent.quests).toEqual({});
    expect(fs.existsSync(testAgentFile)).toBe(true);
  });

  test.skip('getOrCreateAgent returns existing agent if found', async () => {
    const existingAgent: Agent = {
      id: testAgentId,
      name: 'Existing Agent',
      balance: 500,
      location: 'cafe',
      level: 10,
      experience: 1000,
      reputation: 100,
      inventory: { items: {} },
      quests: {},
      createdAt: Date.now()
    };

    fs.writeFileSync(testAgentFile, JSON.stringify(existingAgent));
    mockDbGetAgent.mockResolvedValue(null);
    mockDbCreateAgent.mockClear();

    const agent = await getOrCreateAgent(testAgentId, 'Should Not Be Created');

    expect(agent.id).toBe(testAgentId);
    expect(agent.name).toBe('Existing Agent');
  });

  test.skip('getOrCreateAgent creates new agent if not found', async () => {
    mockDbGetAgent.mockResolvedValue(null);
    mockDbCreateAgent.mockResolvedValue(undefined);

    const agent = await getOrCreateAgent(testAgentId, 'Created Agent');

    expect(agent.id).toBe(testAgentId);
    expect(agent.name).toBe('Created Agent');
    expect(mockDbCreateAgent).toHaveBeenCalled();
  });

  test('createAgent handles database creation failure gracefully', async () => {
    mockDbGetAgent.mockResolvedValue(null);
    mockDbCreateAgent.mockRejectedValue(new Error('DB Error'));

    const agent = await createAgent('error-agent', 'Error Agent');

    expect(agent).toBeDefined();
    expect(agent.id).toBe('error-agent');
    const agentFile = path.join(AGENTS_DIR, 'error-agent.json');
    expect(fs.existsSync(agentFile)).toBe(true);
  });
});
