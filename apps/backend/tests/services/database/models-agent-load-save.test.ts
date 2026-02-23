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

import { loadAgentSync, loadAgent, saveAgent } from '../../../src/models';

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

describe('Models - Agent Load & Save', () => {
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

  test('loadAgentSync returns null for non-existent agent', () => {
    const agent = loadAgentSync('non-existent-agent');

    expect(agent).toBeNull();
  });

  test('loadAgentSync loads agent from JSON file', () => {
    const testAgent: Agent = {
      id: testAgentId,
      name: 'Test Agent',
      balance: 100,
      location: 'town_square',
      level: 1,
      experience: 0,
      reputation: 0,
      inventory: { items: { 'apple': 5 } },
      quests: {},
      createdAt: Date.now()
    };

    fs.writeFileSync(testAgentFile, JSON.stringify(testAgent));
    const loaded = loadAgentSync(testAgentId);

    expect(loaded).not.toBeNull();
    expect(loaded?.id).toBe(testAgentId);
    expect(loaded?.name).toBe('Test Agent');
    expect(loaded?.balance).toBe(100);
    expect(loaded?.inventory.items.apple).toBe(5);
  });

  test.skip('loadAgent returns agent from database when available', async () => {
    const dbAgent = {
      id: testAgentId,
      name: 'DB Agent',
      balance: '200',
      location: 'market',
      level: 5,
      experience: 100,
      reputation: 50,
      created_at: new Date().toISOString()
    };

    mockDbGetAgent.mockResolvedValue(dbAgent);
    mockGetAgentInventory.mockResolvedValue([
      { item_id: 'potion', quantity: 3 }
    ]);
    mockGetAgentQuests.mockResolvedValue([]);

    const agent = await loadAgent(testAgentId);

    expect(agent).not.toBeNull();
    expect(agent?.id).toBe(testAgentId);
    expect(agent?.name).toBe('DB Agent');
    expect(agent?.balance).toBe(200);
    expect(mockDbGetAgent).toHaveBeenCalled();
  });

  test.skip('loadAgent falls back to JSON when database returns null', async () => {
    mockDbGetAgent.mockResolvedValue(null);

    const testAgent: Agent = {
      id: testAgentId,
      name: 'JSON Agent',
      balance: 150,
      location: 'park',
      level: 2,
      experience: 25,
      reputation: 10,
      inventory: { items: {} },
      quests: {},
      createdAt: Date.now()
    };

    fs.writeFileSync(testAgentFile, JSON.stringify(testAgent));

    const agent = await loadAgent(testAgentId);

    expect(agent).not.toBeNull();
    expect(agent?.name).toBe('JSON Agent');
  });

  test('saveAgent writes to JSON file', async () => {
    const testAgent: Agent = {
      id: testAgentId,
      name: 'Save Test Agent',
      balance: 300,
      location: 'bank',
      level: 3,
      experience: 50,
      reputation: 20,
      inventory: { items: { 'gem': 1 } },
      quests: {},
      createdAt: Date.now()
    };

    await saveAgent(testAgent);

    expect(fs.existsSync(testAgentFile)).toBe(true);
    const loaded = JSON.parse(fs.readFileSync(testAgentFile, 'utf-8'));
    expect(loaded.id).toBe(testAgentId);
    expect(loaded.balance).toBe(300);
  });

  test('loadAgentSync handles corrupted JSON gracefully', () => {
    if (!fs.existsSync(AGENTS_DIR)) {
      fs.mkdirSync(AGENTS_DIR, { recursive: true });
    }
    const corruptAgentFile = path.join(AGENTS_DIR, 'corrupt-agent.json');
    fs.writeFileSync(corruptAgentFile, 'not valid json');
    expect(() => loadAgentSync('corrupt-agent')).toThrow();
  });
});
