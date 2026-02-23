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

describe('SocialService Relations', () => {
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

  describe('addRelation', () => {
    test('should add relation between agents', () => {
      const relation = socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, 'friend');

      expect(relation).toBeDefined();
      expect(relation.fromAgentId).toBe(TEST_AGENT_ID);
      expect(relation.toAgentId).toBe(TEST_AGENT_ID_2);
      expect(relation.type).toBe('friend');
      expect(relation.familiarity).toBe(0);
      expect(relation.trust).toBe(50);
      expect(relation.friendship).toBe(10);
    });

    test('should throw error when agent not found', () => {
      expect(() => {
        socialService.addRelation('non-existent', TEST_AGENT_ID_2, 'friend');
      }).toThrow('Agent not found');
    });
  });

  describe('getRelation', () => {
    test('should return relation between agents', () => {
      socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, 'friend');

      const relation = socialService.getRelation(TEST_AGENT_ID, TEST_AGENT_ID_2);
      expect(relation).toBeDefined();
      expect(relation?.type).toBe('friend');
    });

    test('should return null when no relation', () => {
      const relation = socialService.getRelation(TEST_AGENT_ID, TEST_AGENT_ID_2);
      expect(relation).toBeNull();
    });
  });

  describe('getFriends', () => {
    test('should return list of friends', () => {
      socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, 'friend');
      socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_3, 'friend');

      const friends = socialService.getFriends(TEST_AGENT_ID);
      expect(friends.length).toBe(2);
    });

    test('should return empty array when no friends', () => {
      const friends = socialService.getFriends(TEST_AGENT_ID);
      expect(friends).toEqual([]);
    });

    test('should not include blocked users', () => {
      socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, 'friend');
      socialService.blockUser(TEST_AGENT_ID, TEST_AGENT_ID_2);

      const friends = socialService.getFriends(TEST_AGENT_ID);
      expect(friends.length).toBe(0);
    });
  });

  describe('getBlockedUsers', () => {
    test('should return list of blocked users', () => {
      socialService.blockUser(TEST_AGENT_ID, TEST_AGENT_ID_2);
      socialService.blockUser(TEST_AGENT_ID, TEST_AGENT_ID_3);

      const blocked = socialService.getBlockedUsers(TEST_AGENT_ID);
      expect(blocked.length).toBe(2);
    });

    test('should return empty array when no blocked users', () => {
      const blocked = socialService.getBlockedUsers(TEST_AGENT_ID);
      expect(blocked).toEqual([]);
    });
  });

  describe('blockUser', () => {
    test('should block user', () => {
      socialService.blockUser(TEST_AGENT_ID, TEST_AGENT_ID_2);

      const relation = socialService.getRelation(TEST_AGENT_ID, TEST_AGENT_ID_2);
      expect(relation?.blocked).toBe(true);
      expect(relation?.type).toBe('enemy');
    });

    test('should update existing relation to blocked', () => {
      socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, 'friend');
      socialService.blockUser(TEST_AGENT_ID, TEST_AGENT_ID_2);

      const relation = socialService.getRelation(TEST_AGENT_ID, TEST_AGENT_ID_2);
      expect(relation?.blocked).toBe(true);
    });
  });

  describe('unblockUser', () => {
    test('should unblock user', () => {
      socialService.blockUser(TEST_AGENT_ID, TEST_AGENT_ID_2);
      socialService.unblockUser(TEST_AGENT_ID, TEST_AGENT_ID_2);

      const relation = socialService.getRelation(TEST_AGENT_ID, TEST_AGENT_ID_2);
      expect(relation?.blocked).toBe(false);
      expect(relation?.type).toBe('stranger');
    });
  });

  describe('removeFriend', () => {
    test('should remove friend', () => {
      socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, 'friend');
      socialService.removeFriend(TEST_AGENT_ID, TEST_AGENT_ID_2);

      const relation = socialService.getRelation(TEST_AGENT_ID, TEST_AGENT_ID_2);
      expect(relation).toBeNull();
    });

    test('should remove bidirectional relations', () => {
      socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, 'friend');
      socialService.removeFriend(TEST_AGENT_ID, TEST_AGENT_ID_2);

      expect(socialService.getRelation(TEST_AGENT_ID, TEST_AGENT_ID_2)).toBeNull();
      expect(socialService.getRelation(TEST_AGENT_ID_2, TEST_AGENT_ID)).toBeNull();
    });
  });

  describe('updateRelation', () => {
    test('should update relation values (add to existing)', () => {
      socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, 'friend');
      socialService.updateRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, {
        familiarity: 10,
        trust: 20,
        friendship: 15
      });

      const relation = socialService.getRelation(TEST_AGENT_ID, TEST_AGENT_ID_2);
      expect(relation?.familiarity).toBe(10);
      expect(relation?.trust).toBe(70);
      expect(relation?.friendship).toBe(25);
    });

    test('should clamp values between 0 and 100', () => {
      socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, 'friend');
      socialService.updateRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, {
        familiarity: 150
      });

      const relation = socialService.getRelation(TEST_AGENT_ID, TEST_AGENT_ID_2);
      expect(relation?.familiarity).toBe(100);
    });
  });

  describe('sendGift', () => {
    test('should send gift and increase relations', () => {
      socialService.addRelation(TEST_AGENT_ID, TEST_AGENT_ID_2, 'friend');
      socialService.sendGift(TEST_AGENT_ID, TEST_AGENT_ID_2, 'Here is a gift!');

      const relation = socialService.getRelation(TEST_AGENT_ID, TEST_AGENT_ID_2);
      expect(relation?.familiarity).toBe(5);
      expect(relation?.friendship).toBe(13);
      expect(relation?.trust).toBe(52);
    });
  });
});
