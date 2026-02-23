import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

import { createContext } from '../../../src/services/context';

const TEST_AGENT_ID = 'comm-test-agent';
const TEST_AGENT_FILE = path.join(__dirname, '..', '..', '..', 'data', 'agents', `${TEST_AGENT_ID}.json`);
const TEST_AGENT_ID_2 = 'comm-test-agent-2';
const TEST_AGENT_FILE_2 = path.join(__dirname, '..', '..', '..', 'data', 'agents', `${TEST_AGENT_ID_2}.json`);
const MESSAGES_FILE = path.join(__dirname, '..', '..', '..', 'data', 'messages.json');

const createTestAgent = (id: string, filePath: string, balance: number = 1000) => {
  const agent = {
    id,
    name: 'Comm Test Agent',
    balance,
    location: 'town_square',
    inventory: { items: {} },
    quests: {},
    createdAt: Date.now()
  };
  fs.writeFileSync(filePath, JSON.stringify(agent, null, 2));
};

describe('CommunicationService', () => {
  let communicationService: ReturnType<typeof createContext>['communicationService'];

  beforeEach(() => {
    // Create fresh service instance for each test
    const context = createContext();
    communicationService = context.communicationService;

    createTestAgent(TEST_AGENT_ID, TEST_AGENT_FILE, 1000);
    createTestAgent(TEST_AGENT_ID_2, TEST_AGENT_FILE_2, 1000);
    // Clear messages
    if (fs.existsSync(MESSAGES_FILE)) {
      fs.writeFileSync(MESSAGES_FILE, JSON.stringify([], null, 2));
    }
  });

  afterEach(() => {
    if (fs.existsSync(TEST_AGENT_FILE)) {
      fs.unlinkSync(TEST_AGENT_FILE);
    }
    if (fs.existsSync(TEST_AGENT_FILE_2)) {
      fs.unlinkSync(TEST_AGENT_FILE_2);
    }
    // Clean up messages
    if (fs.existsSync(MESSAGES_FILE)) {
      fs.unlinkSync(MESSAGES_FILE);
    }
  });

  describe('sendMessage', () => {
    test('should send a message from one agent to another', () => {
      const message = communicationService.sendMessage(TEST_AGENT_ID, TEST_AGENT_ID_2, 'Hello there!');

      expect(message).toBeDefined();
      expect(message.id).toBeDefined();
      expect(message.from).toBe(TEST_AGENT_ID);
      expect(message.to).toBe(TEST_AGENT_ID_2);
      expect(message.content).toBe('Hello there!');
      expect(message.timestamp).toBeDefined();
    });

    test('should notify listener when message is sent', () => {
      let receivedMessage: any = null;
      communicationService.onMessage(TEST_AGENT_ID_2, (msg) => {
        receivedMessage = msg;
      });

      communicationService.sendMessage(TEST_AGENT_ID, TEST_AGENT_ID_2, 'Test message');

      expect(receivedMessage).toBeDefined();
      expect(receivedMessage.content).toBe('Test message');
    });
  });

  describe('broadcast', () => {
    test('should broadcast a message', () => {
      const message = communicationService.broadcast(TEST_AGENT_ID, 'Hello everyone!');

      expect(message).toBeDefined();
      expect(message.id).toBeDefined();
      expect(message.from).toBe(TEST_AGENT_ID);
      expect(message.to).toBeNull();
      expect(message.content).toBe('Hello everyone!');
    });
  });

  describe('getHistory', () => {
    test('should return message history for agent', () => {
      communicationService.sendMessage(TEST_AGENT_ID, TEST_AGENT_ID_2, 'Message 1');
      communicationService.sendMessage(TEST_AGENT_ID_2, TEST_AGENT_ID, 'Message 2');

      const history = communicationService.getHistory(TEST_AGENT_ID);

      expect(history.length).toBeGreaterThanOrEqual(2);
    });

    test('should respect limit parameter', () => {
      for (let i = 0; i < 10; i++) {
        communicationService.sendMessage(TEST_AGENT_ID, TEST_AGENT_ID_2, `Message ${i}`);
      }

      const history = communicationService.getHistory(TEST_AGENT_ID, 5);
      expect(history.length).toBeLessThanOrEqual(5);
    });

    test('should return empty array for agent with no messages', () => {
      const history = communicationService.getHistory('agent-with-no-messages');
      expect(Array.isArray(history)).toBe(true);
    });
  });

  describe('getInbox', () => {
    test('should return only incoming private messages for target agent', () => {
      communicationService.sendMessage(TEST_AGENT_ID, TEST_AGENT_ID_2, 'to agent2');
      communicationService.sendMessage(TEST_AGENT_ID_2, TEST_AGENT_ID, 'to agent1');

      const inbox = communicationService.getInbox(TEST_AGENT_ID_2, 0, 50, false);
      expect(inbox.length).toBe(1);
      expect(inbox[0]?.to).toBe(TEST_AGENT_ID_2);
      expect(inbox[0]?.from).toBe(TEST_AGENT_ID);
    });

    test('should support since timestamp for incremental polling', () => {
      const first = communicationService.sendMessage(TEST_AGENT_ID, TEST_AGENT_ID_2, 'first');
      communicationService.sendMessage(TEST_AGENT_ID, TEST_AGENT_ID_2, 'second');

      const inbox = communicationService.getInbox(TEST_AGENT_ID_2, first.timestamp, 50, false);
      expect(inbox.length).toBe(1);
      expect(inbox[0]?.content).toBe('second');
    });

    test('should include broadcast messages when includeBroadcast is true', () => {
      communicationService.broadcast(TEST_AGENT_ID, 'hello all');
      const inbox = communicationService.getInbox(TEST_AGENT_ID_2, 0, 50, true);
      expect(inbox.length).toBeGreaterThanOrEqual(1);
      expect(inbox.some((m) => m.to === null)).toBe(true);
    });
  });

  describe('getAllMessages', () => {
    test('should return all messages', () => {
      communicationService.sendMessage(TEST_AGENT_ID, TEST_AGENT_ID_2, 'Test 1');
      communicationService.broadcast(TEST_AGENT_ID, 'Broadcast 1');

      const messages = communicationService.getAllMessages();
      expect(messages.length).toBeGreaterThanOrEqual(2);
    });

    test('should respect limit parameter', () => {
      for (let i = 0; i < 15; i++) {
        communicationService.broadcast(TEST_AGENT_ID, `Broadcast ${i}`);
      }

      const messages = communicationService.getAllMessages(10);
      expect(messages.length).toBeLessThanOrEqual(10);
    });
  });

  describe('onMessage/offMessage', () => {
    test('should register and unregister message listener', () => {
      const callback = (msg: any) => {};

      communicationService.onMessage(TEST_AGENT_ID, callback);
      // After registering, messages should trigger the callback
      communicationService.sendMessage(TEST_AGENT_ID_2, TEST_AGENT_ID, 'Test');

      communicationService.offMessage(TEST_AGENT_ID);
    });
  });
});
