import { WorldEvent } from '../../types';
import { logger } from '../../utils/logger';
import { timeService, TimeService } from '../core/time-service';
import { worldService, WorldService } from '../core/world-service';
import { economyService, EconomyService } from './economy-service';
import {
  tryTriggerRandomEvent,
  triggerEventByName,
  checkFestivalEvents,
  applyEventEffects,
  getCurrentFestival
} from './event-handlers';
import { EVENT_TYPE_DESCRIPTIONS } from './event-types';

class EventService {
  private activeEvents: Map<string, WorldEvent> = new Map();
  private eventListeners: ((event: WorldEvent) => void)[] = [];
  private eventInterval: NodeJS.Timeout | null = null;
  private timeService: TimeService;
  private worldService: WorldService;
  private economyService: EconomyService;

  constructor(
    timeServiceParam: TimeService = timeService,
    worldServiceParam: WorldService = worldService,
    economyServiceParam: EconomyService = economyService
  ) {
    this.timeService = timeServiceParam;
    this.worldService = worldServiceParam;
    this.economyService = economyServiceParam;
    this.startEventLoop();
    logger.info('EventService initialized');
  }

  private startEventLoop(): void {
    this.eventInterval = setInterval(() => {
      tryTriggerRandomEvent((e) => this.triggerEvent(e));
    }, 60 * 60 * 1000);

    checkFestivalEvents(
      () => this.timeService.getWorldTime(),
      (name) => triggerEventByName(name, (e) => this.triggerEvent(e))
    );
  }

  stop(): void {
    if (this.eventInterval) {
      clearInterval(this.eventInterval);
      this.eventInterval = null;
    }
    logger.info('EventService stopped');
  }

  triggerEvent(event: WorldEvent): void {
    this.activeEvents.set(event.id, event);
    logger.info(`Event triggered: ${event.name} (${event.type})`);

    this.eventListeners.forEach(listener => listener(event));
    applyEventEffects(event);

    setTimeout(() => {
      const ev = this.activeEvents.get(event.id);
      if (ev) {
        this.activeEvents.delete(event.id);
        logger.info(`Event ended: ${ev.name}`);
      }
    }, event.endTime - event.startTime);
  }

  getActiveEvents(): WorldEvent[] {
    return Array.from(this.activeEvents.values());
  }

  getEvent(eventId: string): WorldEvent | null {
    return this.activeEvents.get(eventId) || null;
  }

  getCurrentFestival(): string | null {
    return getCurrentFestival(() => this.timeService.getWorldTime());
  }

  onEvent(listener: (event: WorldEvent) => void): void {
    this.eventListeners.push(listener);
  }

  offEvent(listener: (event: WorldEvent) => void): void {
    this.eventListeners = this.eventListeners.filter(l => l !== listener);
  }

  getEventDescription(event: WorldEvent): string {
    return EVENT_TYPE_DESCRIPTIONS[event.type] || '未知';
  }
}

export const eventService = new EventService();
export { EventService };
