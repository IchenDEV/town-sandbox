export interface Item {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
}

export interface Location {
  id: string;
  name: string;
  description: string;
  type: LocationType;
  x?: number;
  y?: number;
  connectedLocations?: string[];
  vibeTags?: string[];
  typicalVisitors?: string[];
  highlights?: string[];
  openHours?: {
    start: number;
    end: number;
  };
  services?: string[];
  menu?: string[];
  priceRange?: 'low' | 'medium' | 'high';
  requiredItems?: string[];
  minBalance?: number;
}

export type LocationType =
  | 'park'
  | 'bank'
  | 'cafe'
  | 'residential'
  | 'restaurant'
  | 'hospital'
  | 'gym'
  | 'school'
  | 'library'
  | 'theater'
  | 'market'
  | 'police'
  | 'real_estate'
  | 'stock_exchange'
  | 'job_center'
  | 'beach'
  | 'mountain'
  | 'zoo'
  | 'museum'
  | 'apartment'
  | 'office'
  | 'restaurant';

export interface WorldData {
  locations: Location[];
  items: ExtendedItem[];
  worldTime: WorldTime;
  weather: Weather;
}

export interface WorldTime {
  timestamp: number;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  dayOfWeek: number;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  isDaytime: boolean;
  timeSpeed: number;
}

export type WeatherType = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy';

export interface Weather {
  type: WeatherType;
  temperature: number;
  humidity: number;
  windSpeed: number;
  visibility: number;
}

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface ItemEffect {
  type: 'health' | 'energy' | 'mood' | 'buff' | 'debuff';
  value: number;
  duration?: number;
}

export interface CraftRecipe {
  inputs: { itemId: string; quantity: number }[];
  outputQuantity: number;
  requiredSkill?: string;
  successRate: number;
}

export interface ExtendedItem extends Item {
  rarity: ItemRarity;
  stackable: boolean;
  maxStack: number;
  usable: boolean;
  equippable: boolean;
  effects?: ItemEffect[];
  craftable: boolean;
  craftRecipe?: CraftRecipe;
}

export type EventType = 'weather' | 'economic' | 'social' | 'festival' | 'emergency';

export interface WorldEvent {
  id: string;
  name: string;
  description: string;
  type: EventType;
  startTime: number;
  endTime: number;
  effects: EventEffect[];
  notification: string;
  isGlobal: boolean;
}

export interface EventEffect {
  target: 'price' | 'location' | 'spawn' | 'weather';
  change: number | Record<string, unknown>;
  duration?: number;
}

export type PropertyType = 'apartment' | 'house' | 'villa' | 'shop' | 'land';

export interface Property {
  id: string;
  name: string;
  type: PropertyType;
  location: string;
  size: number;
  rooms: number;
  price: number;
  monthlyRent: number;
  owner?: string;
  isForSale: boolean;
  isForRent: boolean;
  level: number;
  upgrades: string[];
  description: string;
  amenities: string[];
}
