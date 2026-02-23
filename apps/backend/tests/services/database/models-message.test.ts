import { describe, test, expect, mock, beforeEach } from 'bun:test';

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

import { loadMessages, addMessage } from '../../../src/models';

describe('Models - Messages (DB)', () => {
  beforeEach(() => {
    mockDbGetAllMessages.mockClear();
    mockDbSaveMessage.mockClear();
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
    expect(messages[0].from).toBe('agent-1');
    expect(messages[0].to).toBe('agent-2');
  });

  test('loadMessages returns empty array when database returns empty', async () => {
    mockDbGetAllMessages.mockResolvedValue([]);
    const messages = await loadMessages();

    expect(messages).toHaveLength(0);
  });

  test('addMessage calls database save for private messages', () => {
    addMessage({
      id: 'msg-1',
      from: 'agent-1',
      to: 'agent-2',
      content: 'Hello',
      timestamp: Date.now()
    });

    expect(mockDbSaveMessage).toHaveBeenCalledWith('agent-1', 'agent-2', 'Hello');
  });

  test('addMessage skips broadcast messages (no recipient)', () => {
    addMessage({
      id: 'msg-2',
      from: 'agent-1',
      to: null as any,
      content: 'Broadcast',
      timestamp: Date.now()
    });

    expect(mockDbSaveMessage).not.toHaveBeenCalled();
  });
});
