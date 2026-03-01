/**
 * Dependency Injection Container
 * Creates independent service instances instead of module-level singletons
 */

import { WorldService } from './core/world-service';
import { TimeService } from './core/time-service';
import { EconomyService } from './game/economy-service';
import { CommunicationService } from './social/communication-service';
import { LocationService } from './game/location-service';
import { ItemService } from './game/item-service';
import { SocialService } from './social/social-service';
import { EventService } from './game/event-service';
import { StockService } from './finance/stock-service';
import { ActivityLogService } from './observability/activity-log-service';
import { EconomicIndicatorsService } from './economy/economic-indicators';
import { CentralBankService } from './economy/central-bank';
import { GovernmentService } from './economy/government';
import { EconomyController } from './economy/economy-controller';
import { AgentSkillsService } from './game/agent-skills';
import { QuestService } from './game/quest-service';
import {
  sendFriendRequest,
  getFriendRequests,
  acceptFriendRequest,
  addSocialRelation,
  removeSocialRelation,
  logActivity,
  getRecentLogs,
  getAgentLogs
} from './database';

export interface ServiceContext {
  // Core Services
  worldService: WorldService;
  timeService: TimeService;

  // Game Services
  economyService: EconomyService;
  itemService: ItemService;
  locationService: LocationService;
  agentSkillsService: AgentSkillsService;
  questService: QuestService;

  // Social & Communication
  socialService: SocialService;
  communicationService: CommunicationService;

  // World Events
  eventService: EventService;

  // Financial Services
  stockService: StockService;

  // Economy Services
  economicIndicatorsService: EconomicIndicatorsService;
  centralBankService: CentralBankService;
  governmentService: GovernmentService;
  economyController: EconomyController;

  // Logging
  activityLogService: ActivityLogService;
}

/**
 * Creates a new ServiceContext with independent service instances.
 * Each call creates a fresh set of services without shared state.
 */
export function createContext(): ServiceContext {
  // Create core services first (no dependencies on other services)
  const worldService = new WorldService();
  const timeService = new TimeService();

  // Create services that depend on core services
  const economyService = new EconomyService();
  const locationService = new LocationService({ worldService });

  // Create economy services
  const economicIndicatorsService = new EconomicIndicatorsService();
  const centralBankService = new CentralBankService();
  const governmentService = new GovernmentService();
  const economyController = new EconomyController();
  const agentSkillsService = new AgentSkillsService();

  // Create default database service objects for other services
  const socialDb = {
    sendFriendRequest,
    getFriendRequests,
    acceptFriendRequest,
    addSocialRelation,
    removeSocialRelation
  };
  const activityDb = {
    logActivity,
    getRecentLogs,
    getAgentLogs
  };

  // Create other services
  const itemService = new ItemService(worldService);
  const communicationService = new CommunicationService();
  const socialService = new SocialService(socialDb);
  const eventService = new EventService(timeService, worldService, economyService);
  const stockService = new StockService();
  const activityLogService = new ActivityLogService(activityDb);
  const questService = new QuestService();
  activityLogService.enableDatabase();

  return {
    worldService,
    timeService,
    economyService,
    itemService,
    locationService,
    agentSkillsService,
    questService,
    socialService,
    communicationService,
    eventService,
    stockService,
    economicIndicatorsService,
    centralBankService,
    governmentService,
    economyController,
    activityLogService
  };
}

// Default context for production use (singleton)
export const context = createContext();

// Export individual services from default context for convenience
export const {
  worldService,
  timeService,
  economyService,
  itemService,
  locationService,
  agentSkillsService,
  socialService,
  communicationService,
  eventService,
  stockService,
  economicIndicatorsService,
  centralBankService,
  governmentService,
  economyController,
  activityLogService
} = context;
