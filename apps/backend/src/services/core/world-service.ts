import { WorldData, Location, ExtendedItem } from '../../types';
import { loadWorldData, saveWorldData } from '../../models';
import { logger } from '../../utils/logger';
import config from '../../config/index.js';
import * as fs from 'fs';
import * as path from 'path';

class WorldService {
  private worldData: WorldData;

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

  getLocation(id: string): Location | null {
    return this.worldData.locations.find(loc => loc.id === id) || null;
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
}

export const worldService = new WorldService();
export { WorldService };
