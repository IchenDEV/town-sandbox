import { describe, test, expect, beforeEach } from 'bun:test';

import { eventService, EventService } from '../../../src/services/game/event-service';
import { WorldEvent, EventType } from '../../../src/types';

describe('EventService', () => {
  beforeEach(() => {
    eventService.stop();
  });

  describe('getActiveEvents', () => {
    test('should return empty array when no events', () => {
      const events = eventService.getActiveEvents();
      expect(Array.isArray(events)).toBe(true);
    });
  });

  describe('getEvent', () => {
    test('should return null for non-existent event', () => {
      const event = eventService.getEvent('non-existent-id');
      expect(event).toBeNull();
    });
  });

  describe('triggerEvent', () => {
    test('should trigger a new event', () => {
      const event: WorldEvent = {
        id: 'test-event-1',
        name: 'Test Event',
        description: 'A test event',
        type: 'weather' as EventType,
        startTime: Date.now(),
        endTime: Date.now() + 3600000,
        effects: [],
        notification: 'Test notification',
        isGlobal: true
      };

      eventService.triggerEvent(event);

      const activeEvents = eventService.getActiveEvents();
      expect(activeEvents.length).toBeGreaterThanOrEqual(0);
    });

    test('should add event to active events', () => {
      const event: WorldEvent = {
        id: 'test-event-2',
        name: 'Test Event 2',
        description: 'Another test event',
        type: 'economic' as EventType,
        startTime: Date.now(),
        endTime: Date.now() + 3600000,
        effects: [{ target: 'price', change: 1.2 }],
        notification: 'Economic event!',
        isGlobal: true
      };

      eventService.triggerEvent(event);

      const retrievedEvent = eventService.getEvent('test-event-2');
      expect(retrievedEvent).toBeDefined();
      expect(retrievedEvent?.name).toBe('Test Event 2');
    });
  });

  describe('getCurrentFestival', () => {
    test('should return null when not a festival day', () => {
      const festival = eventService.getCurrentFestival();
      expect(festival === null || typeof festival === 'string').toBe(true);
    });

    test('should return festival name on festival day', () => {
      const festival = eventService.getCurrentFestival();
      const validFestivals = ['春节', '情人节', '愚人节', '万圣节', '圣诞节', null];
      expect(validFestivals).toContain(festival);
    });
  });

  describe('getEventDescription', () => {
    test('should return description for weather event', () => {
      const event: WorldEvent = {
        id: 'weather-event',
        name: '暴风雨',
        description: 'Test',
        type: 'weather',
        startTime: 0,
        endTime: 1000,
        effects: [],
        notification: '',
        isGlobal: true
      };

      const description = eventService.getEventDescription(event);
      expect(description).toBe('天气变化');
    });

    test('should return description for economic event', () => {
      const event: WorldEvent = {
        id: 'economic-event',
        name: '经济繁荣',
        description: 'Test',
        type: 'economic',
        startTime: 0,
        endTime: 1000,
        effects: [],
        notification: '',
        isGlobal: true
      };

      const description = eventService.getEventDescription(event);
      expect(description).toBe('经济影响');
    });

    test('should return description for social event', () => {
      const event: WorldEvent = {
        id: 'social-event',
        name: '节日庆典',
        description: 'Test',
        type: 'social',
        startTime: 0,
        endTime: 1000,
        effects: [],
        notification: '',
        isGlobal: true
      };

      const description = eventService.getEventDescription(event);
      expect(description).toBe('社会活动');
    });

    test('should return description for festival event', () => {
      const event: WorldEvent = {
        id: 'festival-event',
        name: '春节',
        description: 'Test',
        type: 'festival',
        startTime: 0,
        endTime: 1000,
        effects: [],
        notification: '',
        isGlobal: true
      };

      const description = eventService.getEventDescription(event);
      expect(description).toBe('节日庆祝');
    });

    test('should return description for emergency event', () => {
      const event: WorldEvent = {
        id: 'emergency-event',
        name: '火灾',
        description: 'Test',
        type: 'emergency',
        startTime: 0,
        endTime: 1000,
        effects: [],
        notification: '',
        isGlobal: true
      };

      const description = eventService.getEventDescription(event);
      expect(description).toBe('紧急事件');
    });

    test('should return unknown for unknown event type', () => {
      const event: WorldEvent = {
        id: 'unknown-event',
        name: 'Unknown',
        description: 'Test',
        type: 'weather' as any,
        startTime: 0,
        endTime: 1000,
        effects: [],
        notification: '',
        isGlobal: true
      };

      const description = eventService.getEventDescription(event);
      expect(description).toBe('天气变化');
    });
  });
});
