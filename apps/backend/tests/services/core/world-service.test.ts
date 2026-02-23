import { describe, test, expect, beforeEach } from 'bun:test';

import { createContext } from '../../../src/services/context';

describe('WorldService', () => {
  let worldService: ReturnType<typeof createContext>['worldService'];

  beforeEach(() => {
    const context = createContext();
    worldService = context.worldService;
  });

  describe('getLocations', () => {
    test('should return array of locations', () => {
      const locations = worldService.getLocations();
      expect(locations).toBeDefined();
      expect(Array.isArray(locations)).toBe(true);
    });
  });

  describe('getLocation', () => {
    test('should return location by id if exists', () => {
      const locations = worldService.getLocations();
      if (locations.length > 0) {
        const location = worldService.getLocation(locations[0].id);
        expect(location).toBeDefined();
        expect(location?.id).toBe(locations[0].id);
      }
    });

    test('should return null for non-existent location', () => {
      const location = worldService.getLocation('non_existent_location_12345');
      expect(location).toBeNull();
    });
  });

  describe('getItems', () => {
    test('should return array of items', () => {
      const items = worldService.getItems();
      expect(items).toBeDefined();
      expect(Array.isArray(items)).toBe(true);
    });
  });

  describe('getItem', () => {
    test('should return item by id if exists', () => {
      const items = worldService.getItems();
      if (items.length > 0) {
        const item = worldService.getItem(items[0].id);
        expect(item).toBeDefined();
        expect(item?.id).toBe(items[0].id);
      }
    });

    test('should return null for non-existent item', () => {
      const item = worldService.getItem('non_existent_item_12345');
      expect(item).toBeNull();
    });
  });

  describe('getWorldState', () => {
    test('should return complete world state', () => {
      const state = worldService.getWorldState();
      expect(state).toBeDefined();
      expect(state.locations).toBeDefined();
      expect(state.items).toBeDefined();
    });

    test('should return arrays for all properties', () => {
      const state = worldService.getWorldState();
      expect(Array.isArray(state.locations)).toBe(true);
      expect(Array.isArray(state.items)).toBe(true);
    });
  });

  describe('reload', () => {
    test('should reload without error', () => {
      expect(() => {
        worldService.reload();
      }).not.toThrow();
    });
  });
});

describe('WorldService Data Validation', () => {
  let worldService: ReturnType<typeof createContext>['worldService'];

  beforeEach(() => {
    const context = createContext();
    worldService = context.worldService;
  });

  test('locations should have required fields', () => {
    const locations = worldService.getLocations();
    if (locations.length > 0) {
      const location = locations[0];
      expect(location.id).toBeDefined();
      expect(location.name).toBeDefined();
      expect(location.description).toBeDefined();
      expect(location.type).toBeDefined();
    }
  });

  test('items should have required fields', () => {
    const items = worldService.getItems();
    if (items.length > 0) {
      const item = items[0];
      expect(item.id).toBeDefined();
      expect(item.name).toBeDefined();
      expect(item.price).toBeDefined();
      expect(item.category).toBeDefined();
    }
  });

});
