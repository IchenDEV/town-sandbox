import { describe, test, expect, mock, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';
import type { ApiKeyData, Message } from '../../../src/types';

const DATA_DIR = path.join(__dirname, '..', '..', '..', 'data');
const API_KEYS_FILE = path.join(DATA_DIR, 'api-keys.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
const BACKUP_DIR = path.join(DATA_DIR, 'backup');
const BACKUP_API_KEYS = path.join(BACKUP_DIR, 'api-keys.json');
const BACKUP_MESSAGES = path.join(BACKUP_DIR, 'messages.json');

const mockDbSaveMessage = mock(() => Promise.resolve(1));
const mockDbGetAllMessages = mock(() => Promise.resolve([]));
const mockDbGetApiKey = mock(() => Promise.resolve(null));

mock.module('../../../src/services/database', () => {
  const noop = () => Promise.resolve();
  const noopNull = () => Promise.resolve(null);
  const noopArray = () => Promise.resolve([]);
  return {
    saveMessage: mockDbSaveMessage,
    getAllMessages: mockDbGetAllMessages,
    getApiKey: mockDbGetApiKey,
    createAgent: noop,
    getAgent: noopNull,
    updateAgent: noop,
    getAgentInventory: noopArray,
    getAgentQuests: noopArray,
    setAgentInventoryItem: noop,
    updateAgentQuest: noop,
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

import {
  loadApiKeys,
  saveApiKeys,
  findApiKey,
  loadMessages,
  loadMessagesSync,
  saveMessages,
  addMessage
} from '../../../src/models';

function backupDataFiles() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
  if (fs.existsSync(API_KEYS_FILE)) {
    fs.copyFileSync(API_KEYS_FILE, BACKUP_API_KEYS);
  }
  if (fs.existsSync(MESSAGES_FILE)) {
    fs.copyFileSync(MESSAGES_FILE, BACKUP_MESSAGES);
  }
}

function restoreDataFiles() {
  if (fs.existsSync(BACKUP_API_KEYS)) {
    fs.copyFileSync(BACKUP_API_KEYS, API_KEYS_FILE);
  } else if (fs.existsSync(API_KEYS_FILE)) {
    fs.unlinkSync(API_KEYS_FILE);
  }
  if (fs.existsSync(BACKUP_MESSAGES)) {
    fs.copyFileSync(BACKUP_MESSAGES, MESSAGES_FILE);
  } else if (fs.existsSync(MESSAGES_FILE)) {
    fs.unlinkSync(MESSAGES_FILE);
  }
}

function cleanDataFiles() {
  if (fs.existsSync(API_KEYS_FILE)) {
    fs.unlinkSync(API_KEYS_FILE);
  }
  if (fs.existsSync(MESSAGES_FILE)) {
    fs.unlinkSync(MESSAGES_FILE);
  }
}

describe('Models - API Keys', () => {
  beforeEach(() => {
    backupDataFiles();
    cleanDataFiles();
  });

  afterEach(() => {
    restoreDataFiles();
  });

  test('loadApiKeys returns default data when file does not exist', () => {
    const apiKeys = loadApiKeys();

    expect(apiKeys).toBeDefined();
    expect(apiKeys.keys).toEqual([]);
    expect(fs.existsSync(API_KEYS_FILE)).toBe(true);
  });

  test('loadApiKeys loads data from file', () => {
    const testData: ApiKeyData = {
      keys: [
        { key: 'test-key-123', agentId: 'agent-1', agentName: 'Test Agent' }
      ]
    };

    fs.writeFileSync(API_KEYS_FILE, JSON.stringify(testData));
    const loaded = loadApiKeys();

    expect(loaded.keys).toHaveLength(1);
    expect(loaded.keys[0].key).toBe('test-key-123');
  });

  test('saveApiKeys writes data to file', () => {
    const testData: ApiKeyData = {
      keys: [
        { key: 'new-key-456', agentId: 'agent-2', agentName: 'New Agent' }
      ]
    };

    saveApiKeys(testData);

    expect(fs.existsSync(API_KEYS_FILE)).toBe(true);
    const loaded = JSON.parse(fs.readFileSync(API_KEYS_FILE, 'utf-8'));
    expect(loaded.keys[0].key).toBe('new-key-456');
  });

  test.skip('findApiKey returns null for non-existent key', () => {
    const result = findApiKey('non-existent-key');

    expect(result).toBeNull();
  });

  test.skip('findApiKey returns key data for existing key', () => {
    const testData: ApiKeyData = {
      keys: [
        { key: 'existing-key', agentId: 'agent-3', agentName: 'Existing Agent' }
      ]
    };

    fs.writeFileSync(API_KEYS_FILE, JSON.stringify(testData));
    const result = findApiKey('existing-key');

    expect(result).not.toBeNull();
    expect(result?.agentId).toBe('agent-3');
    expect(result?.agentName).toBe('Existing Agent');
  });

  test('loadApiKeys handles corrupted JSON gracefully', () => {
    fs.writeFileSync(API_KEYS_FILE, '{invalid json');
    expect(() => loadApiKeys()).toThrow();
  });
});

describe('Models - Messages', () => {
  beforeEach(() => {
    backupDataFiles();
    cleanDataFiles();
    mockDbGetAllMessages.mockClear();
    mockDbSaveMessage.mockClear();
  });

  afterEach(() => {
    restoreDataFiles();
  });

  test('loadMessagesSync returns empty array when file does not exist', () => {
    const messages = loadMessagesSync();

    expect(messages).toEqual([]);
    expect(fs.existsSync(MESSAGES_FILE)).toBe(true);
  });

  test('loadMessagesSync loads messages from JSON file', () => {
    const testMessages: Message[] = [
      { id: '1', from: 'agent-1', to: 'agent-2', content: 'Hello', timestamp: Date.now() }
    ];

    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(testMessages));
    const loaded = loadMessagesSync();

    expect(loaded).toHaveLength(1);
    expect(loaded[0].content).toBe('Hello');
  });

  test('saveMessages writes messages to file', () => {
    const testMessages: Message[] = [
      { id: '1', from: 'agent-1', to: 'agent-2', content: 'Test message', timestamp: Date.now() }
    ];

    saveMessages(testMessages);

    expect(fs.existsSync(MESSAGES_FILE)).toBe(true);
    const loaded = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf-8'));
    expect(loaded).toHaveLength(1);
  });

  test.skip('loadMessages returns messages from database when available', async () => {
    const dbMessages = [
      {
        id: 1,
        senderId: 'agent-1',
        receiverId: 'agent-2',
        content: 'DB Message',
        createdAt: new Date().toISOString()
      }
    ];

    mockDbGetAllMessages.mockResolvedValue(dbMessages);

    const messages = await loadMessages();

    expect(messages).toHaveLength(1);
    expect(messages[0].content).toBe('DB Message');
  });

  test('loadMessages returns messages from database', async () => {
    const dbMessages = [
      {
        id: 1,
        senderId: 'agent-1',
        receiverId: 'agent-2',
        content: 'DB Message',
        createdAt: new Date().toISOString()
      }
    ];

    mockDbGetAllMessages.mockResolvedValue(dbMessages);

    const messages = await loadMessages();

    expect(messages).toHaveLength(1);
    expect(messages[0].content).toBe('DB Message');
  });

  test('loadMessages returns empty array when database returns empty', async () => {
    mockDbGetAllMessages.mockResolvedValue([]);

    const messages = await loadMessages();

    expect(messages).toHaveLength(0);
  });

  test('addMessage adds message and limits to 1000 messages', () => {
    const messages: Message[] = [];
    for (let i = 0; i < 1000; i++) {
      messages.push({
        id: `msg-${i}`,
        from: 'agent-1',
        to: 'agent-2',
        content: `Message ${i}`,
        timestamp: Date.now() + i
      });
    }
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages));

    const newMessage: Message = {
      id: 'new-msg',
      from: 'agent-3',
      to: 'agent-4',
      content: 'New message',
      timestamp: Date.now()
    };

    addMessage(newMessage);

    const loaded = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf-8'));
    expect(loaded).toHaveLength(1000);
    expect(loaded[loaded.length - 1].id).toBe('new-msg');
  });

  test.skip('addMessage saves to database when recipient is specified', () => {
    const newMessage: Message = {
      id: 'db-msg',
      from: 'agent-1',
      to: 'agent-2',
      content: 'Message to save to DB',
      timestamp: Date.now()
    };

    addMessage(newMessage);

    expect(mockDbSaveMessage).toHaveBeenCalledWith('agent-1', 'agent-2', 'Message to save to DB');
  });
});
