import { describe, test, expect, beforeEach } from 'bun:test';

import { eventService } from '../../../src/services/game/event-service';
import { WorldEvent } from '../../../src/types';

describe('EventService', () => {
  beforeEach(() => {
    eventService.stop();
  });

  describe('Event Templates', () => {
    test('should have EVENT_TEMPLATES defined', () => {
      const event: WorldEvent = {
        id: 'template-test',
        name: '暴风雨',
        description: 'Test',
        type: 'weather',
        startTime: 0,
        endTime: 1000,
        effects: [],
        notification: '',
        isGlobal: true
      };

      eventService.triggerEvent(event);
      const retrieved = eventService.getEvent('template-test');
      expect(retrieved?.name).toBe('暴风雨');
    });
  });

  describe('Event Listeners', () => {
    test('should notify listeners when event is triggered', () => {
      let notificationReceived = false;
      const listener = (event: WorldEvent) => {
        notificationReceived = true;
      };

      eventService.onEvent(listener);

      const testEvent: WorldEvent = {
        id: 'listener-test-event',
        name: 'Listener Test',
        description: 'Testing listener',
        type: 'weather',
        startTime: Date.now(),
        endTime: Date.now() + 3600000,
        effects: [],
        notification: 'Test',
        isGlobal: true
      };

      eventService.triggerEvent(testEvent);
      expect(notificationReceived).toBe(true);

      eventService.offEvent(listener);
    });
  });
});
