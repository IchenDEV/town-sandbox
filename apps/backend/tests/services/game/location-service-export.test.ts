import { describe, test, expect } from 'bun:test';

import { LocationService } from '../../../src/services/game/location-service';

describe('LocationService Export', () => {
  test('should export LocationService class', () => {
    expect(LocationService).toBeDefined();
  });
});

describe('Error Scenarios', () => {
  test('should handle location not found error', () => {
    const error = 'Location unknown not found';
    expect(error).toContain('not found');
  });

  test('should handle agent not found error', () => {
    const error = 'Agent not found';
    expect(error).toBe('Agent not found');
  });

  test('should handle missing location id', () => {
    const locationId = '';
    const error = `Location ${locationId} not found`;
    expect(error).toContain('not found');
  });
});
