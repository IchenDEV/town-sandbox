import { describe, test, expect, beforeEach } from 'bun:test';

import { eventService, EventService } from '../../../src/services/game/event-service';
import { WorldEvent, EventType } from '../../../src/types';

describe('EventService', () => {
  beforeEach(() => {
    eventService.stop();
  });

  describe('getEvent', () => {
    test('can run without a background timer', () => {
      const service = new EventService(undefined, undefined, undefined, { startBackgroundLoop: false });
      expect(service.hasBackgroundTimer()).toBe(false);
    });

    test('should return null for non-existent event', () => {
      const event = eventService.getEvent('non-existent-id');
      expect(event).toBeNull();
    });
  });

  describe('triggerEvent', () => {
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

  });
});
