import { WorldData, Location, ExtendedItem } from '../../types';
import { loadWorldData, saveWorldData } from '../../models';
import { logger } from '../../utils/logger';
import config from '../../config/index.js';
import * as fs from 'fs';
import * as path from 'path';
import { pool } from '../database';

const DB_LOCATION_CACHE_TTL_MS = 30_000;

type LocationRow = {
  id: string;
  name: string;
  description: string | null;
  type: string | null;
  x: number | null;
  y: number | null;
  connected_locations: unknown;
};

class WorldService {
  private worldData: WorldData;
  private dbLocations: Location[] | null = null;
  private dbLocationsExpireAt = 0;
  private dbLocationsPromise: Promise<Location[]> | null = null;

  constructor() {
    this.worldData = loadWorldData();
    this.loadItems();
    logger.info(`WorldService initialized with ${this.worldData.locations.length} locations and ${this.worldData.items.length} items`);
  }

  private loadItems(): void {
    try {
      const itemsPath = path.join(config.dataDir, 'items.json');
      if (fs.existsSync(itemsPath)) {
        const itemsData = JSON.parse(fs.readFileSync(itemsPath, 'utf-8'));
        if (itemsData.items && Array.isArray(itemsData.items)) {
          const existingIds = new Set(this.worldData.items.map(i => i.id));
          const newItems = itemsData.items.filter((item: ExtendedItem) => !existingIds.has(item.id));
          this.worldData.items = [...this.worldData.items, ...newItems];
          logger.info(`Loaded ${newItems.length} new items from items.json`);
        }
      }
    } catch (error) {
      logger.error('Error loading items.json:', error);
    }
  }

  getLocations(): Location[] {
    return this.worldData.locations;
  }

  async getLocationsAsync(): Promise<Location[]> {
    if (!config.isVercel) {
      return this.getLocations();
    }

    const now = Date.now();
    if (this.dbLocations && this.dbLocationsExpireAt > now) {
      return this.dbLocations;
    }

    if (!this.dbLocationsPromise) {
      this.dbLocationsPromise = this.loadLocationsFromDatabase().finally(() => {
        this.dbLocationsPromise = null;
      });
    }

    try {
      const locations = await this.dbLocationsPromise;
      this.dbLocations = locations;
      this.dbLocationsExpireAt = now + DB_LOCATION_CACHE_TTL_MS;
      return locations;
    } catch (error) {
      logger.warn('Failed to load locations from database:', error);
      return this.getLocations();
    }
  }

  getLocation(id: string): Location | null {
    return this.worldData.locations.find(loc => loc.id === id) || null;
  }

  async getLocationAsync(id: string): Promise<Location | null> {
    const locations = await this.getLocationsAsync();
    return locations.find(loc => loc.id === id) || null;
  }

  getItems(): ExtendedItem[] {
    return this.worldData.items as ExtendedItem[];
  }

  getItem(id: string): ExtendedItem | null {
    return (this.worldData.items.find(item => item.id === id) as ExtendedItem) || null;
  }

  reload(): void {
    this.worldData = loadWorldData();
    this.loadItems();
    logger.info('World data reloaded');
  }

  getWorldState() {
    return {
      locations: this.getLocations(),
      items: this.getItems()
    };
  }

  async getWorldStateAsync() {
    return {
      locations: await this.getLocationsAsync(),
      items: this.getItems()
    };
  }

  private async loadLocationsFromDatabase(): Promise<Location[]> {
    const result = await pool.query(`
      SELECT id, name, description, type, x, y, connected_locations
      FROM locations
      ORDER BY id ASC
    `);

    return (result.rows as LocationRow[]).map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description || '',
      type: (row.type || 'park') as Location['type'],
      x: row.x ?? undefined,
      y: row.y ?? undefined,
      connectedLocations: Array.isArray(row.connected_locations)
        ? row.connected_locations.map(String)
        : [],
    }));
  }
}

export const worldService = new WorldService();
export { WorldService };
