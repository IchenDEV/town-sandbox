import { WorldEvent } from '../../types';
import { logger } from '../../utils/logger';
import { EVENT_TEMPLATES, generateId } from './event-types';

export function applyEventEffects(event: WorldEvent): void {
  for (const effect of event.effects) {
    switch (effect.target) {
      case 'weather':
        logger.info(`Event effect: weather - ${JSON.stringify(effect.change)}`);
        break;
      case 'price':
        logger.info(`Event effect: price - ${JSON.stringify(effect.change)}`);
        break;
      case 'spawn':
        logger.info(`Event effect: spawn - ${JSON.stringify(effect.change)}`);
        break;
      default:
        break;
    }
  }
}

export function tryTriggerRandomEvent(triggerEvent: (event: WorldEvent) => void): void {
  if (Math.random() > 0.3) return;

  const template = EVENT_TEMPLATES[Math.floor(Math.random() * EVENT_TEMPLATES.length)];
  const duration = 1 * 60 * 60 * 1000;
  const event: WorldEvent = {
    ...template,
    id: generateId(),
    startTime: Date.now(),
    endTime: Date.now() + duration
  };

  triggerEvent(event);
}

export function triggerEventByName(
  name: string,
  triggerEvent: (event: WorldEvent) => void
): void {
  const template = EVENT_TEMPLATES.find(e => e.name === name);
  if (!template) return;

  const duration = 24 * 60 * 60 * 1000;
  const event: WorldEvent = {
    ...template,
    id: generateId(),
    startTime: Date.now(),
    endTime: Date.now() + duration
  };

  triggerEvent(event);
}

export function checkFestivalEvents(
  getWorldTime: () => { month: number; day: number },
  triggerEventByNameFn: (name: string) => void
): void {
  const worldTime = getWorldTime();
  const { month, day } = worldTime;

  if (month === 1 && day === 1) triggerEventByNameFn('春节');
  if (month === 2 && day === 14) triggerEventByNameFn('情人节');
  if (month === 10 && day === 31) triggerEventByNameFn('万圣节');
  if (month === 12 && day === 25) triggerEventByNameFn('圣诞节');
}

export function getCurrentFestival(getWorldTime: () => { month: number; day: number }): string | null {
  const { month, day } = getWorldTime();

  if (month === 1 && day === 1) return '春节';
  if (month === 2 && day === 14) return '情人节';
  if (month === 4 && day === 1) return '愚人节';
  if (month === 10 && day === 31) return '万圣节';
  if (month === 12 && day === 25) return '圣诞节';

  return null;
}
