import { WorldTime, Weather } from '../../types';
import { logger } from '../../utils/logger';
import { calculateWorldTime, getTimePeriod } from './time-calc';
import { generateWeather, updateWeatherForSeason } from './weather-logic';

class TimeService {
  private worldTime: WorldTime;
  private weather: Weather;
  private timeInterval: NodeJS.Timeout | null = null;
  private weatherInterval: NodeJS.Timeout | null = null;
  private listeners: ((time: WorldTime) => void)[] = [];
  private weatherListeners: ((weather: Weather) => void)[] = [];

  constructor() {
    const now = Date.now();
    this.worldTime = calculateWorldTime(now);
    this.weather = generateWeather(this.worldTime);

    if (this.worldTime.season === 'winter') {
      this.weather.type = Math.random() > 0.5 ? 'snowy' : 'cloudy';
      this.weather.temperature = -5 + Math.random() * 10;
    } else if (this.worldTime.season === 'summer') {
      this.weather.type = Math.random() > 0.3 ? 'sunny' : 'cloudy';
      this.weather.temperature = 25 + Math.random() * 10;
    }

    logger.info(`TimeService initialized: ${this.getTimeString()}, Weather: ${this.weather.type}`);
  }

  start(intervalMs: number = 1000): void {
    if (this.timeInterval) return;

    this.timeInterval = setInterval(() => this.updateTime(), intervalMs);
    this.weatherInterval = setInterval(() => this.updateWeather(), intervalMs * 300);
    if (typeof this.timeInterval === 'object' && 'unref' in this.timeInterval) {
      this.timeInterval.unref();
    }
    if (typeof this.weatherInterval === 'object' && 'unref' in this.weatherInterval) {
      this.weatherInterval.unref();
    }

    logger.info('TimeService started');
  }

  stop(): void {
    if (this.timeInterval) {
      clearInterval(this.timeInterval);
      this.timeInterval = null;
    }
    if (this.weatherInterval) {
      clearInterval(this.weatherInterval);
      this.weatherInterval = null;
    }
    logger.info('TimeService stopped');
  }

  private updateTime(): void {
    this.syncTimeFromClock(true);
  }

  private syncTimeFromClock(notifyListeners: boolean): void {
    const oldTime = { ...this.worldTime };
    this.worldTime = calculateWorldTime(Date.now());

    if (oldTime.isDaytime !== this.worldTime.isDaytime) {
      logger.info(`Day/Night changed: ${oldTime.isDaytime ? 'Day' : 'Night'} -> ${this.worldTime.isDaytime ? 'Day' : 'Night'}`);
    }

    if (oldTime.season !== this.worldTime.season) {
      logger.info(`Season changed: ${oldTime.season} -> ${this.worldTime.season}`);
      updateWeatherForSeason(this.weather, this.worldTime.season);
    }

    if (notifyListeners) {
      this.listeners.forEach(listener => listener(this.worldTime));
    }
  }

  private updateWeather(): void {
    const oldWeather = { ...this.weather };
    this.weather = generateWeather(this.worldTime);
    updateWeatherForSeason(this.weather, this.worldTime.season);

    if (oldWeather.type !== this.weather.type) {
      logger.info(`Weather changed: ${oldWeather.type} -> ${this.weather.type}`);
      this.weatherListeners.forEach(listener => listener(this.weather));
    }
  }

  getWorldTime(): WorldTime {
    this.syncTimeFromClock(false);
    return { ...this.worldTime };
  }

  getWeather(): Weather {
    this.syncTimeFromClock(false);
    return { ...this.weather };
  }

  getTimeString(): string {
    const { hour, minute, isDaytime, season } = this.getWorldTime();
    const period = isDaytime ? '白天' : '夜晚';
    const seasonNames = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} (${period}, ${seasonNames[season]}季)`;
  }

  getWeatherForecast(days: number = 3): Weather[] {
    const forecast: Weather[] = [];
    let tempWeather = { ...this.weather };

    for (let i = 0; i < days; i++) {
      if (Math.random() > 0.7) {
        tempWeather = generateWeather(this.worldTime);
      }
      forecast.push({ ...tempWeather });
    }

    return forecast;
  }

  onTimeChange(listener: (time: WorldTime) => void): void {
    this.listeners.push(listener);
  }

  offTimeChange(listener: (time: WorldTime) => void): void {
    this.listeners = this.listeners.filter(l => l !== listener);
  }

  onWeatherChange(listener: (weather: Weather) => void): void {
    this.weatherListeners.push(listener);
  }

  offWeatherChange(listener: (weather: Weather) => void): void {
    this.weatherListeners = this.weatherListeners.filter(l => l !== listener);
  }

  isLocationOpen(openHours?: { start: number; end: number }): boolean {
    if (!openHours) return true;
    const currentHour = this.getWorldTime().hour;
    return currentHour >= openHours.start && currentHour < openHours.end;
  }

  getTimePeriod(): string {
    return getTimePeriod(this.getWorldTime().hour);
  }
}

export const timeService = new TimeService();
export { TimeService };
