import { SocialRelation } from '../../types';
import { logger } from '../../utils/logger';
import { loadAgentSync, saveAgent } from '../../models';

export function getRelation(agentId: string, targetAgentId: string): SocialRelation | null {
  const agent = loadAgentSync(agentId);
  if (!agent || !agent.relationships) return null;
  return agent.relationships[targetAgentId] || null;
}

export function getFriends(agentId: string): SocialRelation[] {
  const agent = loadAgentSync(agentId);
  if (!agent || !agent.relationships) return [];

  return Object.values(agent.relationships).filter(
    r => r.type === 'friend' && !r.blocked
  );
}

export function getBlockedUsers(agentId: string): SocialRelation[] {
  const agent = loadAgentSync(agentId);
  if (!agent || !agent.relationships) return [];

  return Object.values(agent.relationships).filter(r => r.blocked);
}

export function blockUser(
  agentId: string,
  targetAgentId: string,
  getRelationFn: (agentId: string, targetAgentId: string) => SocialRelation | null,
  addRelationFn: (agentId: string, targetAgentId: string, type: string) => void,
  persist: (agentId: string, targetAgentId: string, type: string) => void
): void {
  const relation = getRelationFn(agentId, targetAgentId);
  if (relation) {
    relation.blocked = true;
    relation.type = 'enemy';

    const agent = loadAgentSync(agentId);
    if (agent && agent.relationships) {
      agent.relationships[targetAgentId] = relation;
      saveAgent(agent);
    }
  } else {
    addRelationFn(agentId, targetAgentId, 'enemy');
    const agent = loadAgentSync(agentId);
    if (agent && agent.relationships && agent.relationships[targetAgentId]) {
      agent.relationships[targetAgentId].blocked = true;
      saveAgent(agent);
    }
  }

  persist(agentId, targetAgentId, 'enemy');
  logger.info(`User blocked: ${agentId} blocked ${targetAgentId}`);
}

export function unblockUser(
  agentId: string,
  targetAgentId: string,
  getRelationFn: (agentId: string, targetAgentId: string) => SocialRelation | null
): void {
  const relation = getRelationFn(agentId, targetAgentId);
  if (relation) {
    relation.blocked = false;
    relation.type = 'stranger';

    const agent = loadAgentSync(agentId);
    if (agent && agent.relationships) {
      agent.relationships[targetAgentId] = relation;
      saveAgent(agent);
    }

    logger.info(`User unblocked: ${agentId} unblocked ${targetAgentId}`);
  }
}

export function updateRelation(
  agentId: string,
  targetAgentId: string,
  delta: Partial<SocialRelation>,
  getRelationFn: (agentId: string, targetAgentId: string) => SocialRelation | null
): void {
  const relation = getRelationFn(agentId, targetAgentId);
  if (!relation) return;

  if (delta.familiarity) relation.familiarity = Math.min(100, Math.max(0, relation.familiarity + delta.familiarity));
  if (delta.trust) relation.trust = Math.min(100, Math.max(0, relation.trust + delta.trust));
  if (delta.friendship) relation.friendship = Math.min(100, Math.max(0, relation.friendship + delta.friendship));
  relation.lastInteraction = Date.now();

  const agent = loadAgentSync(agentId);
  if (agent && agent.relationships) {
    agent.relationships[targetAgentId] = relation;
    saveAgent(agent);
  }
}
