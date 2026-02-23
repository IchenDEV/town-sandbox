import { describe, test, expect } from 'bun:test';

describe('Location Type Validation', () => {
  test('should validate complete location', () => {
    const { Location } = require('../../../src/types');
    const location: Location = {
      id: 'park',
      name: 'Central Park',
      description: 'A beautiful park',
      type: 'park'
    };

    expect(location.id).toBe('park');
    expect(location.name).toBe('Central Park');
    expect(location.type).toBe('park');
  });

  test('should allow optional openHours', () => {
    const { Location } = require('../../../src/types');
    const location: Location = {
      id: 'shop',
      name: 'Shop',
      description: 'A shop',
      type: 'shop',
      openHours: { start: 9, end: 18 }
    };

    expect(location.openHours).toBeDefined();
    expect(location.openHours?.start).toBe(9);
    expect(location.openHours?.end).toBe(18);
  });

  test('should allow optional services', () => {
    const { Location } = require('../../../src/types');
    const location: Location = {
      id: 'hospital',
      name: 'Hospital',
      description: 'Medical facility',
      type: 'hospital',
      services: ['heal', 'medicine']
    };

    expect(location.services).toBeDefined();
    expect(location.services?.length).toBe(2);
  });

  test('should allow optional services for market', () => {
    const { Location } = require('../../../src/types');
    const location: Location = {
      id: 'market',
      name: 'Market',
      description: 'A marketplace',
      type: 'market',
      services: ['shop', 'trade']
    };

    expect(location.services).toBeDefined();
  });

  test('should allow optional menu', () => {
    const { Location } = require('../../../src/types');
    const location: Location = {
      id: 'restaurant',
      name: 'Restaurant',
      description: 'Fine dining',
      type: 'restaurant',
      menu: ['pizza', 'pasta']
    };

    expect(location.menu).toBeDefined();
  });

  test('should allow priceRange', () => {
    const { Location } = require('../../../src/types');
    const location: Location = {
      id: 'restaurant',
      name: 'Restaurant',
      description: 'Fine dining',
      type: 'restaurant',
      priceRange: 'high'
    };

    expect(location.priceRange).toBe('high');
  });

  test('should allow requiredItems', () => {
    const { Location } = require('../../../src/types');
    const location: Location = {
      id: 'gym',
      name: 'Gym',
      description: 'Fitness center',
      type: 'gym',
      requiredItems: ['water', 'towel']
    };

    expect(location.requiredItems).toBeDefined();
  });

  test('should allow minBalance', () => {
    const { Location } = require('../../../src/types');
    const location: Location = {
      id: 'vip_club',
      name: 'VIP Club',
      description: 'Exclusive club',
      type: 'restaurant',
      minBalance: 1000
    };

    expect(location.minBalance).toBe(1000);
  });
});

describe('Location Type Enum', () => {
  test('should accept park type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'p', name: 'P', description: '', type: 'park' };
    expect(location.type).toBe('park');
  });

  test('should accept shop type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 's', name: 'S', description: '', type: 'shop' };
    expect(location.type).toBe('shop');
  });

  test('should accept bank type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'b', name: 'B', description: '', type: 'bank' };
    expect(location.type).toBe('bank');
  });

  test('should accept cafe type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'c', name: 'C', description: '', type: 'cafe' };
    expect(location.type).toBe('cafe');
  });

  test('should accept residential type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'r', name: 'R', description: '', type: 'residential' };
    expect(location.type).toBe('residential');
  });

  test('should accept restaurant type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'r', name: 'R', description: '', type: 'restaurant' };
    expect(location.type).toBe('restaurant');
  });

  test('should accept hospital type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'h', name: 'H', description: '', type: 'hospital' };
    expect(location.type).toBe('hospital');
  });

  test('should accept gym type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'g', name: 'G', description: '', type: 'gym' };
    expect(location.type).toBe('gym');
  });

  test('should accept school type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 's', name: 'S', description: '', type: 'school' };
    expect(location.type).toBe('school');
  });

  test('should accept library type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'l', name: 'L', description: '', type: 'library' };
    expect(location.type).toBe('library');
  });

  test('should accept theater type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 't', name: 'T', description: '', type: 'theater' };
    expect(location.type).toBe('theater');
  });

  test('should accept market type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'm', name: 'M', description: '', type: 'market' };
    expect(location.type).toBe('market');
  });

  test('should accept police type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'p', name: 'P', description: '', type: 'police' };
    expect(location.type).toBe('police');
  });

  test('should accept real_estate type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'r', name: 'R', description: '', type: 'real_estate' };
    expect(location.type).toBe('real_estate');
  });

  test('should accept stock_exchange type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 's', name: 'S', description: '', type: 'stock_exchange' };
    expect(location.type).toBe('stock_exchange');
  });

  test('should accept job_center type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'j', name: 'J', description: '', type: 'job_center' };
    expect(location.type).toBe('job_center');
  });

  test('should accept beach type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'b', name: 'B', description: '', type: 'beach' };
    expect(location.type).toBe('beach');
  });

  test('should accept mountain type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'm', name: 'M', description: '', type: 'mountain' };
    expect(location.type).toBe('mountain');
  });

  test('should accept zoo type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'z', name: 'Z', description: '', type: 'zoo' };
    expect(location.type).toBe('zoo');
  });

  test('should accept museum type', () => {
    const { Location } = require('../../../src/types');
    const location: Location = { id: 'm', name: 'M', description: '', type: 'museum' };
    expect(location.type).toBe('museum');
  });
});
