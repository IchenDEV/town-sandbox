import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

import { createContext } from '../../../src/services/context';

const TEST_AGENT_ID = 'social-test-agent';
const TEST_AGENT_FILE = path.join(__dirname, '..', '..', '..', 'data', 'agents', `${TEST_AGENT_ID}.json`);
const TEST_AGENT_ID_2 = 'social-test-agent-2';
const TEST_AGENT_FILE_2 = path.join(__dirname, '..', '..', '..', 'data', 'agents', `${TEST_AGENT_ID_2}.json`);
const TEST_AGENT_ID_3 = 'social-test-agent-3';
const TEST_AGENT_FILE_3 = path.join(__dirname, '..', '..', '..', 'data', 'agents', `${TEST_AGENT_ID_3}.json`);

const createTestAgent = (id: string, filePath: string) => {
  const agent = {
    id,
    name: 'Social Test Agent',
    balance: 1000,
    location: 'town_square',
    inventory: { items: {} },
    quests: {},
    relationships: {},
    createdAt: Date.now()
  };
  fs.writeFileSync(filePath, JSON.stringify(agent, null, 2));
};

describe('SocialService', () => {
  let socialService: ReturnType<typeof createContext>['socialService'];

  beforeEach(() => {
    const context = createContext();
    socialService = context.socialService;

    createTestAgent(TEST_AGENT_ID, TEST_AGENT_FILE);
    createTestAgent(TEST_AGENT_ID_2, TEST_AGENT_FILE_2);
    createTestAgent(TEST_AGENT_ID_3, TEST_AGENT_FILE_3);
  });

  afterEach(() => {
    if (fs.existsSync(TEST_AGENT_FILE)) {
      fs.unlinkSync(TEST_AGENT_FILE);
    }
    if (fs.existsSync(TEST_AGENT_FILE_2)) {
      fs.unlinkSync(TEST_AGENT_FILE_2);
    }
    if (fs.existsSync(TEST_AGENT_FILE_3)) {
      fs.unlinkSync(TEST_AGENT_FILE_3);
    }
  });

  describe('Online Status', () => {
    test('should set agent online', () => {
      socialService.setAgentOnline(TEST_AGENT_ID);
      expect(socialService.isAgentOnline(TEST_AGENT_ID)).toBe(true);
    });

    test('should set agent offline', () => {
      socialService.setAgentOnline(TEST_AGENT_ID);
      socialService.setAgentOffline(TEST_AGENT_ID);
      expect(socialService.isAgentOnline(TEST_AGENT_ID)).toBe(false);
    });

    test('should return false for unknown agent', () => {
      expect(socialService.isAgentOnline('unknown-agent')).toBe(false);
    });
  });

  describe('sendFriendRequest', () => {
    test('should send friend request', () => {
      const request = socialService.sendFriendRequest(TEST_AGENT_ID, TEST_AGENT_ID_2, 'Hello!');

      expect(request).toBeDefined();
      expect(request.id).toBeDefined();
      expect(request.fromAgentId).toBe(TEST_AGENT_ID);
      expect(request.toAgentId).toBe(TEST_AGENT_ID_2);
      expect(request.message).toBe('Hello!');
      expect(request.status).toBe('pending');
    });

    test('should throw error when sending to yourself', () => {
      expect(() => {
        socialService.sendFriendRequest(TEST_AGENT_ID, TEST_AGENT_ID, 'Hello!');
      }).toThrow('Cannot send friend request to yourself');
    });

    test('should throw error when target agent not found', () => {
      expect(() => {
        socialService.sendFriendRequest(TEST_AGENT_ID, 'non-existent', 'Hello!');
      }).toThrow('Target agent not found');
    });

    test('should throw error when already friends', () => {
      socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, 'friend');

      expect(() => {
        socialService.sendFriendRequest(TEST_AGENT_ID, TEST_AGENT_ID_2, 'Hello!');
      }).toThrow('Already friends');
    });
  });

  describe('getFriendRequests', () => {
    test('should return pending friend requests', () => {
      socialService.sendFriendRequest(TEST_AGENT_ID, TEST_AGENT_ID_2);

      const requests = socialService.getFriendRequests(TEST_AGENT_ID_2);
      expect(requests.length).toBeGreaterThan(0);
    });

    test('should return empty array when no requests', () => {
      const requests = socialService.getFriendRequests(TEST_AGENT_ID);
      expect(requests).toEqual([]);
    });
  });

  describe('respondFriendRequest', () => {
    test('should accept friend request', () => {
      const request = socialService.sendFriendRequest(TEST_AGENT_ID, TEST_AGENT_ID_2);

      socialService.respondFriendRequest(request.id, TEST_AGENT_ID_2, true);

      const relation = socialService.getRelation(TEST_AGENT_ID_2, TEST_AGENT_ID);
      expect(relation?.type).toBe('friend');
    });

    test('should throw error for non-existent request', () => {
      expect(() => {
        socialService.respondFriendRequest('non-existent', TEST_AGENT_ID, true);
      }).toThrow('Friend request not found');
    });

    test('should throw error when unauthorized', () => {
      const request = socialService.sendFriendRequest(TEST_AGENT_ID, TEST_AGENT_ID_2);

      expect(() => {
        socialService.respondFriendRequest(request.id, TEST_AGENT_ID_3, true);
      }).toThrow('Not authorized to respond to this request');
    });
  });
});
