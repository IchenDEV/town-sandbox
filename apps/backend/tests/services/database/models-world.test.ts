import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';
import type { WorldData } from '../../../src/types';

const DATA_DIR = path.join(__dirname, '..', '..', '..', 'data');
const WORLD_FILE = path.join(DATA_DIR, 'world.json');
const BACKUP_DIR = path.join(DATA_DIR, 'backup');
const BACKUP_WORLD = path.join(BACKUP_DIR, 'world.json');

function backupDataFiles() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
  if (fs.existsSync(WORLD_FILE)) {
    fs.copyFileSync(WORLD_FILE, BACKUP_WORLD);
  }
}

function restoreDataFiles() {
  if (fs.existsSync(BACKUP_WORLD)) {
    fs.copyFileSync(BACKUP_WORLD, WORLD_FILE);
  } else if (fs.existsSync(WORLD_FILE)) {
    fs.unlinkSync(WORLD_FILE);
  }
}

function cleanDataFiles() {
  if (fs.existsSync(WORLD_FILE)) {
    fs.unlinkSync(WORLD_FILE);
  }
}

import { loadWorldData, saveWorldData } from '../../../src/models';

describe('Models - World Data', () => {
  beforeEach(() => {
    backupDataFiles();
    cleanDataFiles();
  });

  afterEach(() => {
    restoreDataFiles();
  });

  test('loadWorldData returns default data when file does not exist', () => {
    const worldData = loadWorldData();

    expect(worldData).toBeDefined();
    expect(worldData.locations).toEqual([]);
    expect(worldData.items).toEqual([]);
    expect(worldData.worldTime).toBeDefined();
    expect(worldData.weather).toBeDefined();
  });

  test('loadWorldData loads data from file', () => {
    const testData: WorldData = {
      locations: [{ id: 'test', name: 'Test Location', description: 'Test', type: 'shop' }],
      items: [],
      worldTime: {
        timestamp: Date.now(),
        year: 2024,
        month: 1,
        day: 1,
        hour: 8,
        minute: 0,
        second: 0,
        dayOfWeek: 1,
        season: 'spring',
        isDaytime: true,
        timeSpeed: 1
      },
      weather: {
        type: 'sunny',
        temperature: 20,
        humidity: 50,
        windSpeed: 10,
        visibility: 10000
      }
    };

    fs.writeFileSync(WORLD_FILE, JSON.stringify(testData));
    const loadedData = loadWorldData();

    expect(loadedData.locations).toHaveLength(1);
    expect(loadedData.locations[0].id).toBe('test');
  });

  test('saveWorldData writes data to file', () => {
    const testData: WorldData = {
      locations: [],
      items: [],
      worldTime: {
        timestamp: Date.now(),
        year: 2024,
        month: 1,
        day: 1,
        hour: 8,
        minute: 0,
        second: 0,
        dayOfWeek: 1,
        season: 'summer',
        isDaytime: true,
        timeSpeed: 1
      },
      weather: {
        type: 'rainy',
        temperature: 15,
        humidity: 80,
        windSpeed: 5,
        visibility: 5000
      }
    };

    saveWorldData(testData);

    expect(fs.existsSync(WORLD_FILE)).toBe(true);
    const loaded = JSON.parse(fs.readFileSync(WORLD_FILE, 'utf-8'));
    expect(loaded.weather.type).toBe('rainy');
  });

  test('loadWorldData handles corrupted JSON gracefully', () => {
    fs.writeFileSync(WORLD_FILE, 'not valid json');
    expect(() => loadWorldData()).toThrow();
  });
});
