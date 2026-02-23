import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';

import { createContext } from '../../../src/services/context';
import { LocationService } from '../../../src/services/game/location-service';

const DATA_DIR = path.join(__dirname, '..', '..', '..', 'data');
const TEST_AGENT_ID = 'location-test-agent';
const TEST_AGENT_FILE = path.join(DATA_DIR, 'agents', `${TEST_AGENT_ID}.json`);

const createTestAgent = (id: string, filePath: string, location: string = 'town_square') => {
  const agent = {
    id,
    name: 'Location Test Agent',
    balance: 1000,
    location,
    inventory: { items: {} },
    quests: {},
    createdAt: Date.now()
  };
  fs.writeFileSync(filePath, JSON.stringify(agent, null, 2));
};

describe('LocationService', () => {
  let locationService: ReturnType<typeof createContext>['locationService'];

  beforeEach(() => {
    const context = createContext();
    locationService = context.locationService;

    createTestAgent(TEST_AGENT_ID, TEST_AGENT_FILE, 'town_square');
  });

  afterEach(() => {
    if (fs.existsSync(TEST_AGENT_FILE)) {
      fs.unlinkSync(TEST_AGENT_FILE);
    }
  });

  describe('getLocations', () => {
    test('should return array of locations', () => {
      const locations = locationService.getLocations();
      expect(Array.isArray(locations)).toBe(true);
      expect(locations.length).toBeGreaterThan(0);
    });

    test('should have valid location structure', () => {
      const locations = locationService.getLocations();
      const location = locations[0];
      expect(location.id).toBeDefined();
      expect(location.name).toBeDefined();
      expect(location.description).toBeDefined();
      expect(location.type).toBeDefined();
    });
  });

  describe('getLocation', () => {
    test('should return location by id', () => {
      const locations = locationService.getLocations();
      const firstLocation = locations[0];

      const location = locationService.getLocation(firstLocation.id);
      expect(location).toBeDefined();
      expect(location?.id).toBe(firstLocation.id);
    });

    test('should return null for non-existent location', () => {
      const location = locationService.getLocation('non-existent-location');
      expect(location).toBeNull();
    });
  });

  describe('moveTo', () => {
    test('should move agent to valid location', async () => {
      const locations = locationService.getLocations();
      const targetLocation = locations[0];

      const result = await locationService.moveTo(TEST_AGENT_ID, targetLocation.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(targetLocation.id);
    });

    test('should throw error for non-existent location', async () => {
      await expect(locationService.moveTo(TEST_AGENT_ID, 'non-existent-location')).rejects.toThrow('Location non-existent-location not found');
    });

    test('should throw error for non-existent agent', async () => {
      const locations = locationService.getLocations();
      const targetLocation = locations[0];

      await expect(locationService.moveTo('non-existent-agent', targetLocation.id)).rejects.toThrow('Agent not found');
    });
  });

  describe('getAgentLocation', () => {
    test('should return agent location', async () => {
      const location = await locationService.getAgentLocation(TEST_AGENT_ID);
      expect(location).toBeDefined();
      expect(location?.id).toBe('town_square');
    });

    test('should return null for non-existent agent', async () => {
      const location = await locationService.getAgentLocation('non-existent-agent');
      expect(location).toBeNull();
    });
  });
});
