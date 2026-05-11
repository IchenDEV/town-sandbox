import { Agent, Location } from '../../types';
import { loadAgent, saveAgent } from '../../models';
import { WorldService } from '../core/world-service';
import { logger } from '../../utils/logger';

// Agent model functions interface for dependency injection
export interface LocationServiceDeps {
  worldService?: WorldService;
  agentModel?: {
    loadAgent: (agentId: string) => Promise<Agent | null>;
    saveAgent: (agent: Agent) => Promise<void>;
  };
}

class LocationService {
  private worldService: WorldService;
  private agentModel: {
    loadAgent: (agentId: string) => Promise<Agent | null>;
    saveAgent: (agent: Agent) => Promise<void>;
  };

  constructor(deps?: LocationServiceDeps) {
    this.worldService = deps?.worldService || new WorldService();
    this.agentModel = deps?.agentModel || { loadAgent, saveAgent };
  }

  getLocations(): Location[] {
    return this.worldService.getLocations();
  }

  async getLocationsAsync(): Promise<Location[]> {
    return this.worldService.getLocationsAsync();
  }

  getLocation(id: string): Location | null {
    return this.worldService.getLocation(id);
  }

  async getLocationAsync(id: string): Promise<Location | null> {
    return this.worldService.getLocationAsync(id);
  }

  async moveTo(agentId: string, locationId: string): Promise<Location> {
    const location = await this.worldService.getLocationAsync(locationId);
    if (!location) {
      throw new Error(`Location ${locationId} not found`);
    }

    const agent = await this.agentModel.loadAgent(agentId);
    if (!agent) {
      throw new Error('Agent not found');
    }

    agent.location = locationId;
    await this.agentModel.saveAgent(agent);

    logger.info(`Agent ${agentId} moved to ${locationId} (${location.name})`);
    return location;
  }

  async getAgentLocation(agentId: string): Promise<Location | null> {
    const agent = await this.agentModel.loadAgent(agentId);
    if (!agent) {
      return null;
    }
    return this.worldService.getLocationAsync(agent.location);
  }
}

export const locationService = new LocationService();
export { LocationService };
