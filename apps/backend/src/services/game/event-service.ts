import { WorldEvent } from '../../types';
import { logger } from '../../utils/logger';
import config from '../../config';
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

export interface EventServiceOptions {
  startBackgroundLoop?: boolean;
}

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
    economyServiceParam: EconomyService = economyService,
    options: EventServiceOptions = {},
  ) {
    this.timeService = timeServiceParam;
    this.worldService = worldServiceParam;
    this.economyService = economyServiceParam;
    if (options.startBackgroundLoop ?? !config.isVercel) {
      this.startEventLoop();
    } else {
      this.checkFestivalEvents();
    }
    logger.info('EventService initialized');
  }

  private startEventLoop(): void {
    if (this.eventInterval) return;
    this.eventInterval = setInterval(() => {
      this.tick();
    }, 60 * 60 * 1000);
    if (typeof this.eventInterval === 'object' && 'unref' in this.eventInterval) {
      this.eventInterval.unref();
    }

    this.checkFestivalEvents();
  }

  private checkFestivalEvents(): void {
    checkFestivalEvents(
      () => this.timeService.getWorldTime(),
      (name) => triggerEventByName(name, (e) => this.triggerEvent(e))
    );
  }

  tick(): void {
    tryTriggerRandomEvent((e) => this.triggerEvent(e));
    this.checkFestivalEvents();
    this.pruneExpiredEvents();
  }

  stop(): void {
    if (this.eventInterval) {
      clearInterval(this.eventInterval);
      this.eventInterval = null;
    }
    logger.info('EventService stopped');
  }

  hasBackgroundTimer(): boolean {
    return this.eventInterval !== null;
  }

  triggerEvent(event: WorldEvent): void {
    this.pruneExpiredEvents();
    this.activeEvents.set(event.id, event);
    logger.info(`Event triggered: ${event.name} (${event.type})`);

    this.eventListeners.forEach(listener => listener(event));
    applyEventEffects(event);

    if (!config.isVercel) {
      const timeout = setTimeout(() => {
        const ev = this.activeEvents.get(event.id);
        if (ev) {
          this.activeEvents.delete(event.id);
          logger.info(`Event ended: ${ev.name}`);
        }
      }, event.endTime - event.startTime);
      if (typeof timeout === 'object' && 'unref' in timeout) {
        timeout.unref();
      }
    }
  }

  getActiveEvents(): WorldEvent[] {
    this.pruneExpiredEvents();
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

  private pruneExpiredEvents(now: number = Date.now()): void {
    for (const [id, event] of this.activeEvents) {
      if (event.endTime <= now) {
        this.activeEvents.delete(id);
      }
    }
  }
}

export const eventService = new EventService();
export { EventService };
