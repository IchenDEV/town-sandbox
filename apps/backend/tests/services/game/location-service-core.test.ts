import { describe, test, expect, beforeEach } from 'bun:test';
import { LocationService } from '../../../src/services/game/location-service';
import { WorldService } from '../../../src/services/core/world-service';
import type { Agent, Location } from '../../../src/types';

const TEST_AGENT_ID = 'location-test-agent';
const TEST_LOCATIONS: Location[] = [
  {
    id: 'town_square',
    name: 'Town Square',
    description: 'Central test location',
    type: 'park',
  },
  {
    id: 'market',
    name: 'Market',
    description: 'Market test location',
    type: 'market',
  },
];

function createAgentModel() {
  const store = new Map<string, Agent>();
  return {
    store,
    agentModel: {
      loadAgent: async (id: string) => {
        const agent = store.get(id);
        return agent ? { ...agent } : null;
      },
      saveAgent: async (agent: Agent) => {
        store.set(agent.id, { ...agent });
      },
    },
  };
}

describe('LocationService', () => {
  let locationService: LocationService;
  let agentStore: Map<string, Agent>;

  beforeEach(() => {
    const worldService = new WorldService();
    worldService.getLocations = () => TEST_LOCATIONS;
    worldService.getLocation = (id: string) => TEST_LOCATIONS.find((location) => location.id === id) || null;

    const { store, agentModel } = createAgentModel();
    agentStore = store;
    locationService = new LocationService({ worldService, agentModel });

    agentStore.set(TEST_AGENT_ID, {
      id: TEST_AGENT_ID, name: 'Location Test Agent', balance: 1000,
      location: 'town_square', inventory: { items: {} }, quests: {}, createdAt: Date.now(),
    });
  });

  describe('getLocations', () => {
    test('should return array of locations', () => {
      const locations = locationService.getLocations();
      expect(Array.isArray(locations)).toBe(true);
      expect(locations.length).toBeGreaterThan(0);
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
