import { describe, test, expect, beforeEach } from 'bun:test';

import { createContext } from '../../../src/services/context';

describe('WorldService', () => {
  let worldService: ReturnType<typeof createContext>['worldService'];

  beforeEach(() => {
    const context = createContext();
    worldService = context.worldService;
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

});
