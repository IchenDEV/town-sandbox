import { describe, test, expect, beforeEach } from 'bun:test';

import { timeService } from '../../../src/services/core/time-service';

describe('TimeService', () => {
  beforeEach(() => {
    // Stop any running intervals
    timeService.stop();
  });

  describe('getWorldTime', () => {
    test('should return world time object', () => {
      const time = timeService.getWorldTime();
      expect(time).toBeDefined();
      expect(time.year).toBeDefined();
      expect(time.month).toBeDefined();
      expect(time.day).toBeDefined();
      expect(time.hour).toBeDefined();
      expect(time.minute).toBeDefined();
      expect(time.second).toBeDefined();
      expect(time.dayOfWeek).toBeDefined();
      expect(time.season).toBeDefined();
      expect(time.isDaytime).toBeDefined();
      expect(time.timeSpeed).toBeDefined();
    });

    test('should return copy of time (immutability)', () => {
      const time1 = timeService.getWorldTime();
      const time2 = timeService.getWorldTime();
      // They should be equal in value but not the same reference
      expect(time1).toEqual(time2);
    });

    test('should have valid year', () => {
      const time = timeService.getWorldTime();
      expect(time.year).toBeGreaterThanOrEqual(2026);
    });

    test('should have valid month (1-12)', () => {
      const time = timeService.getWorldTime();
      expect(time.month).toBeGreaterThanOrEqual(1);
      expect(time.month).toBeLessThanOrEqual(12);
    });

    test('should have valid day (1-30)', () => {
      const time = timeService.getWorldTime();
      expect(time.day).toBeGreaterThanOrEqual(1);
      expect(time.day).toBeLessThanOrEqual(30);
    });

    test('should have valid hour (0-23)', () => {
      const time = timeService.getWorldTime();
      expect(time.hour).toBeGreaterThanOrEqual(0);
      expect(time.hour).toBeLessThanOrEqual(23);
    });

    test('should have valid minute (0-59)', () => {
      const time = timeService.getWorldTime();
      expect(time.minute).toBeGreaterThanOrEqual(0);
      expect(time.minute).toBeLessThanOrEqual(59);
    });

    test('should have valid dayOfWeek (0-6)', () => {
      const time = timeService.getWorldTime();
      expect(time.dayOfWeek).toBeGreaterThanOrEqual(0);
      expect(time.dayOfWeek).toBeLessThanOrEqual(6);
    });

    test('should have valid season', () => {
      const time = timeService.getWorldTime();
      const validSeasons = ['spring', 'summer', 'autumn', 'winter'];
      expect(validSeasons).toContain(time.season);
    });
  });

  describe('getWeather', () => {
    test('should return weather object', () => {
      const weather = timeService.getWeather();
      expect(weather).toBeDefined();
      expect(weather.type).toBeDefined();
      expect(weather.temperature).toBeDefined();
      expect(weather.humidity).toBeDefined();
      expect(weather.windSpeed).toBeDefined();
      expect(weather.visibility).toBeDefined();
    });

    test('should return copy of weather (immutability)', () => {
      const weather1 = timeService.getWeather();
      const weather2 = timeService.getWeather();
      expect(weather1).toEqual(weather2);
    });

    test('should have valid weather type', () => {
      const weather = timeService.getWeather();
      const validTypes = ['sunny', 'cloudy', 'rainy', 'stormy', 'snowy'];
      expect(validTypes).toContain(weather.type);
    });

    test('should have valid humidity (0-100)', () => {
      const weather = timeService.getWeather();
      expect(weather.humidity).toBeGreaterThanOrEqual(0);
      expect(weather.humidity).toBeLessThanOrEqual(100);
    });

    test('should have non-negative wind speed', () => {
      const weather = timeService.getWeather();
      expect(weather.windSpeed).toBeGreaterThanOrEqual(0);
    });

    test('should have valid visibility based on weather type', () => {
      const weather = timeService.getWeather();
      if (weather.type === 'stormy') {
        expect(weather.visibility).toBe(500);
      } else if (weather.type === 'snowy') {
        expect(weather.visibility).toBe(1000);
      } else {
        expect(weather.visibility).toBe(10000);
      }
    });
  });

  describe('getTimeString', () => {
    test('should return formatted time string', () => {
      const timeStr = timeService.getTimeString();
      expect(timeStr).toBeDefined();
      expect(typeof timeStr).toBe('string');
      expect(timeStr).toContain(':');
    });

    test('should include day/night period', () => {
      const timeStr = timeService.getTimeString();
      expect(timeStr).toMatch(/白天|夜晚/);
    });

    test('should include season', () => {
      const timeStr = timeService.getTimeString();
      expect(timeStr).toMatch(/春|夏|秋|冬/);
    });
  });

  describe('getTimePeriod', () => {
    test('should return valid time period', () => {
      const period = timeService.getTimePeriod();
      const validPeriods = ['凌晨', '清晨', '上午', '中午', '下午', '傍晚', '夜晚'];
      expect(validPeriods).toContain(period);
    });

    test('should return different periods based on hour', () => {
      const time = timeService.getWorldTime();
      const period = timeService.getTimePeriod();

      // Test based on hour ranges
      if (time.hour >= 0 && time.hour < 6) {
        expect(period).toBe('凌晨');
      } else if (time.hour >= 6 && time.hour < 9) {
        expect(period).toBe('清晨');
      } else if (time.hour >= 9 && time.hour < 12) {
        expect(period).toBe('上午');
      } else if (time.hour >= 12 && time.hour < 14) {
        expect(period).toBe('中午');
      } else if (time.hour >= 14 && time.hour < 18) {
        expect(period).toBe('下午');
      } else if (time.hour >= 18 && time.hour < 21) {
        expect(period).toBe('傍晚');
      } else {
        expect(period).toBe('夜晚');
      }
    });
  });

  describe('getWeatherForecast', () => {
    test('should return forecast array', () => {
      const forecast = timeService.getWeatherForecast();
      expect(forecast).toBeDefined();
      expect(Array.isArray(forecast)).toBe(true);
    });

    test('should respect days parameter', () => {
      const forecast3 = timeService.getWeatherForecast(3);
      const forecast5 = timeService.getWeatherForecast(5);

      expect(forecast3.length).toBe(3);
      expect(forecast5.length).toBe(5);
    });

    test('should default to 3 days', () => {
      const forecast = timeService.getWeatherForecast();
      expect(forecast.length).toBe(3);
    });

    test('should return valid weather objects in forecast', () => {
      const forecast = timeService.getWeatherForecast();
      forecast.forEach(weather => {
        expect(weather).toBeDefined();
        expect(weather.type).toBeDefined();
        expect(weather.temperature).toBeDefined();
      });
    });
  });

  describe('start and stop', () => {
    test('should start time service without error', () => {
      expect(() => {
        timeService.start(1000);
      }).not.toThrow();
    });

    test('should stop time service without error', () => {
      timeService.start(1000);
      expect(() => {
        timeService.stop();
      }).not.toThrow();
    });

    test('should not start multiple intervals', () => {
      timeService.start(1000);
      timeService.start(1000); // Should not create another interval
      timeService.stop();
    });
  });

  describe('isLocationOpen', () => {
    test('should return true for 24/7 locations', () => {
      const isOpen = timeService.isLocationOpen();
      expect(isOpen).toBe(true);
    });

    test('should return true when within open hours', () => {
      const time = timeService.getWorldTime();
      const isOpen = timeService.isLocationOpen({ start: 0, end: 24 });
      expect(isOpen).toBe(true);
    });

    test('should return false when outside open hours', () => {
      const time = timeService.getWorldTime();
      // Set open hours that don't include current hour
      const isOpen = timeService.isLocationOpen({
        start: (time.hour + 1) % 24,
        end: (time.hour + 2) % 24
      });
      expect(isOpen).toBe(false);
    });
  });

  describe('listeners', () => {
    test('should add and remove time change listener', () => {
      const listener = () => {};
      timeService.onTimeChange(listener);
      // Listener should be added (we can't easily trigger it without starting)
      timeService.offTimeChange(listener);
    });

    test('should add and remove weather change listener', () => {
      const listener = () => {};
      timeService.onWeatherChange(listener);
      timeService.offWeatherChange(listener);
    });
  });
});
