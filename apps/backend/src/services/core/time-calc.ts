import { WorldTime } from '../../types';

const SEASONS = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'] as const;

export function calculateWorldTime(realTimestamp: number): WorldTime {
  const baseTimestamp = 1735689600000;
  const gameMinutes = Math.floor((realTimestamp - baseTimestamp) / 1000);

  const totalMinutes = gameMinutes % (24 * 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;

  const totalDays = Math.floor(gameMinutes / (24 * 60));
  const year = 2026 + Math.floor(totalDays / 365);
  const dayOfYear = totalDays % 365;
  const month = Math.floor(dayOfYear / 30) + 1;
  const day = (dayOfYear % 30) + 1;

  const dayOfWeek = totalDays % 7;
  const season = SEASONS[(month - 1) % 12];
  const isDaytime = totalHours >= 6 && totalHours < 18;

  return {
    timestamp: realTimestamp,
    year,
    month,
    day,
    hour: totalHours,
    minute,
    second: 0,
    dayOfWeek,
    season,
    isDaytime,
    timeSpeed: 60
  };
}

export function getTimePeriod(hour: number): string {
  if (hour >= 0 && hour < 6) return '凌晨';
  if (hour >= 6 && hour < 9) return '清晨';
  if (hour >= 9 && hour < 12) return '上午';
  if (hour >= 12 && hour < 14) return '中午';
  if (hour >= 14 && hour < 18) return '下午';
  if (hour >= 18 && hour < 21) return '傍晚';
  return '夜晚';
}
