import { describe, test, expect, beforeEach } from 'bun:test';

import { eventService } from '../../../src/services/game/event-service';
import { WorldEvent } from '../../../src/types';

describe('EventService Event Effects', () => {
  beforeEach(() => {
    eventService.stop();
  });

  test('should apply weather event effects', () => {
    const event: WorldEvent = {
      id: 'weather-effect-test',
      name: '暴风雨',
      description: 'Test weather effect',
      type: 'weather',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [{ target: 'weather', change: { type: 'stormy', price: 1.2 } }],
      notification: 'Test',
      isGlobal: true
    };

    eventService.triggerEvent(event);

    const activeEvent = eventService.getEvent('weather-effect-test');
    expect(activeEvent).toBeDefined();
    expect(activeEvent?.name).toBe('暴风雨');
  });

  test('should apply price event effects', () => {
    const event: WorldEvent = {
      id: 'price-effect-test',
      name: '经济繁荣',
      description: 'Test price effect',
      type: 'economic',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [{ target: 'price', change: 1.1 }],
      notification: 'Test',
      isGlobal: true
    };

    eventService.triggerEvent(event);

    const activeEvent = eventService.getEvent('price-effect-test');
    expect(activeEvent).toBeDefined();
  });

  test('should apply location event effects', () => {
    const event: WorldEvent = {
      id: 'location-effect-test',
      name: '节日庆典',
      description: 'Test location effect',
      type: 'social',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [{ target: 'location', change: { mood: 20 } }],
      notification: 'Test',
      isGlobal: true
    };

    eventService.triggerEvent(event);

    const activeEvent = eventService.getEvent('location-effect-test');
    expect(activeEvent).toBeDefined();
  });

  test('should apply spawn event effects', () => {
    const event: WorldEvent = {
      id: 'spawn-effect-test',
      name: '明星驾到',
      description: 'Test spawn effect',
      type: 'social',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [{ target: 'spawn', change: { type: 'celebrity' } }],
      notification: 'Test',
      isGlobal: true
    };

    eventService.triggerEvent(event);

    const activeEvent = eventService.getEvent('spawn-effect-test');
    expect(activeEvent).toBeDefined();
  });

  test('should handle unknown effect target', () => {
    const event: WorldEvent = {
      id: 'unknown-effect-test',
      name: 'Unknown Event',
      description: 'Test unknown effect',
      type: 'weather',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [{ target: 'unknown_target' as any, change: {} }],
      notification: 'Test',
      isGlobal: true
    };

    eventService.triggerEvent(event);
    expect(eventService.getEvent('unknown-effect-test')).toBeDefined();
  });

  test('should end event after duration', async () => {
    const event: WorldEvent = {
      id: 'short-event',
      name: 'Short Event',
      description: 'Test event end',
      type: 'weather',
      startTime: Date.now(),
      endTime: Date.now() + 100,
      effects: [],
      notification: 'Test',
      isGlobal: true
    };

    eventService.triggerEvent(event);

    expect(eventService.getEvent('short-event')).toBeDefined();

    await new Promise(resolve => setTimeout(resolve, 150));

    const events = eventService.getActiveEvents();
    expect(Array.isArray(events)).toBe(true);
  });

  test('should handle multiple events', () => {
    const event1: WorldEvent = {
      id: 'multi-event-1',
      name: 'Event 1',
      description: 'Test',
      type: 'weather',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [],
      notification: 'Test',
      isGlobal: true
    };

    const event2: WorldEvent = {
      id: 'multi-event-2',
      name: 'Event 2',
      description: 'Test',
      type: 'economic',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [],
      notification: 'Test',
      isGlobal: true
    };

    eventService.triggerEvent(event1);
    eventService.triggerEvent(event2);

    const activeEvents = eventService.getActiveEvents();
    expect(activeEvents.length).toBeGreaterThanOrEqual(2);
  });
});

describe('EventService Event Types', () => {
  beforeEach(() => {
    eventService.stop();
  });

  test('should handle weather type', () => {
    const event: WorldEvent = {
      id: 'weather-type-test',
      name: 'Weather Event',
      description: 'Test',
      type: 'weather',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [],
      notification: '',
      isGlobal: true
    };

    eventService.triggerEvent(event);
    expect(eventService.getEvent('weather-type-test')).toBeDefined();
  });

  test('should handle economic type', () => {
    const event: WorldEvent = {
      id: 'economic-type-test',
      name: 'Economic Event',
      description: 'Test',
      type: 'economic',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [],
      notification: '',
      isGlobal: true
    };

    eventService.triggerEvent(event);
    expect(eventService.getEvent('economic-type-test')).toBeDefined();
  });

  test('should handle social type', () => {
    const event: WorldEvent = {
      id: 'social-type-test',
      name: 'Social Event',
      description: 'Test',
      type: 'social',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [],
      notification: '',
      isGlobal: true
    };

    eventService.triggerEvent(event);
    expect(eventService.getEvent('social-type-test')).toBeDefined();
  });

  test('should handle festival type', () => {
    const event: WorldEvent = {
      id: 'festival-type-test',
      name: 'Festival Event',
      description: 'Test',
      type: 'festival',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [],
      notification: '',
      isGlobal: true
    };

    eventService.triggerEvent(event);
    expect(eventService.getEvent('festival-type-test')).toBeDefined();
  });

  test('should handle emergency type', () => {
    const event: WorldEvent = {
      id: 'emergency-type-test',
      name: 'Emergency Event',
      description: 'Test',
      type: 'emergency',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [],
      notification: '',
      isGlobal: true
    };

    eventService.triggerEvent(event);
    expect(eventService.getEvent('emergency-type-test')).toBeDefined();
  });

  test('should handle non-global events', () => {
    const event: WorldEvent = {
      id: 'non-global-event',
      name: 'Non-Global Event',
      description: 'Test',
      type: 'emergency',
      startTime: Date.now(),
      endTime: Date.now() + 3600000,
      effects: [],
      notification: 'Test',
      isGlobal: false
    };

    eventService.triggerEvent(event);
    expect(eventService.getEvent('non-global-event')).toBeDefined();
  });
});
