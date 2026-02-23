import { describe, it, expect } from 'vitest';
import type {
  Location,
  WorldTime,
  Weather,
  Agent,
  ActivityLog,
  Item,
} from '../src/types';

// Type validation tests - these verify the interfaces are correctly exported
// and can be used to construct valid objects

describe('types/index', () => {
  describe('Location type', () => {
    it('should allow creating a valid Location object', () => {
      const location: Location = {
        id: 'loc-1',
        name: 'Test Cafe',
        type: 'cafe',
        description: 'A nice cafe',
        openHours: { start: 9, end: 18 },
        services: ['coffee', 'wifi'],
      };

      expect(location.id).toBe('loc-1');
      expect(location.type).toBe('cafe');
      expect(location.openHours?.start).toBe(9);
      expect(location.services).toHaveLength(2);
    });

    it('should allow optional fields to be omitted', () => {
      const location: Location = {
        id: 'loc-2',
        name: 'Basic Location',
        type: 'park',
      };

      expect(location.description).toBeUndefined();
      expect(location.openHours).toBeUndefined();
      expect(location.services).toBeUndefined();
    });
  });

  describe('WorldTime type', () => {
    it('should allow creating a valid WorldTime object', () => {
      const worldTime: WorldTime = {
        hour: 14,
        minute: 30,
        day: 5,
      };

      expect(worldTime.hour).toBe(14);
      expect(worldTime.minute).toBe(30);
      expect(worldTime.day).toBe(5);
    });
  });

  describe('Weather type', () => {
    it('should allow creating a valid Weather object', () => {
      const weather: Weather = {
        type: 'sunny',
        temperature: 25,
      };

      expect(weather.type).toBe('sunny');
      expect(weather.temperature).toBe(25);
    });
  });

  describe('Agent type', () => {
    it('should allow creating a valid Agent object', () => {
      const agent: Agent = {
        id: 'agent-1',
        name: 'Test Agent',
        location: 'town_square',
        balance: 1000,
        status: 'active',
      };

      expect(agent.id).toBe('agent-1');
      expect(agent.balance).toBe(1000);
    });

    it('should allow optional status', () => {
      const agent: Agent = {
        id: 'agent-2',
        name: 'Another Agent',
        location: 'cafe',
        balance: 500,
      };

      expect(agent.status).toBeUndefined();
    });
  });

  describe('ActivityLog type', () => {
    it('should allow creating a valid ActivityLog object with string details', () => {
      const log: ActivityLog = {
        id: 'log-1',
        agentId: 'agent-1',
        agentName: 'Test Agent',
        action: 'move',
        details: 'Moved to cafe',
        location: 'cafe',
        timestamp: 1234567890,
      };

      expect(log.id).toBe('log-1');
      expect(typeof log.details).toBe('string');
    });

    it('should allow creating a valid ActivityLog object with object details', () => {
      const log: ActivityLog = {
        id: 'log-2',
        agentId: 'agent-1',
        agentName: 'Test Agent',
        action: 'purchase',
        details: { item: 'coffee', price: 5 },
        location: 'cafe',
        timestamp: 1234567891,
      };

      expect(log.id).toBe('log-2');
      expect(typeof log.details).toBe('object');
    });

    it('should allow optional fields', () => {
      const log: ActivityLog = {
        id: 'log-3',
        agentId: 'agent-1',
        agentName: 'Test Agent',
        action: 'work',
        timestamp: 1234567892,
      };

      expect(log.details).toBeUndefined();
      expect(log.location).toBeUndefined();
    });
  });

  describe('Item type', () => {
    it('should allow creating a valid Item object', () => {
      const item: Item = {
        id: 'item-1',
        name: 'Coffee',
        type: 'food',
        price: 5,
        description: 'A hot cup of coffee',
      };

      expect(item.id).toBe('item-1');
      expect(item.type).toBe('food');
    });

    it('should allow optional description', () => {
      const item: Item = {
        id: 'item-2',
        name: 'Water',
        type: 'drink',
        price: 2,
      };

      expect(item.description).toBeUndefined();
    });
  });

});
