import { SocialRelation, FriendRequest, RelationType } from '../../types';
import { logger } from '../../utils/logger';
import { loadAgentSync, saveAgent } from '../../models';

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export interface FriendLogicContext {
  friendRequests: Map<string, FriendRequest>;
  getRelation: (agentId: string, targetAgentId: string) => SocialRelation | null;
  addRelation: (fromAgentId: string, toAgentId: string, type: RelationType) => SocialRelation;
  persistFriendRequest: (fromAgentId: string, toAgentId: string) => void;
  persistAcceptFriendRequest: (requestId: number) => void;
}

export function sendFriendRequest(
  ctx: FriendLogicContext,
  fromAgentId: string,
  toAgentId: string,
  message?: string
): FriendRequest {
  if (fromAgentId === toAgentId) {
    throw new Error('Cannot send friend request to yourself');
  }

  const toAgent = loadAgentSync(toAgentId);
  if (!toAgent) {
    throw new Error('Target agent not found');
  }

  const relation = ctx.getRelation(fromAgentId, toAgentId);
  if (relation && relation.type === 'friend') {
    throw new Error('Already friends');
  }

  if (relation?.blocked) {
    throw new Error('Cannot send friend request to blocked user');
  }

  const request: FriendRequest = {
    id: generateId(),
    fromAgentId,
    toAgentId,
    message,
    timestamp: Date.now(),
    status: 'pending'
  };

  ctx.friendRequests.set(request.id, request);
  ctx.persistFriendRequest(fromAgentId, toAgentId);

  logger.info(`Friend request sent from ${fromAgentId} to ${toAgentId}`);
  return request;
}

export function respondFriendRequest(
  ctx: FriendLogicContext,
  requestId: string,
  agentId: string,
  accept: boolean
): void {
  const request = ctx.friendRequests.get(requestId);
  if (!request) {
    throw new Error('Friend request not found');
  }

  if (request.toAgentId !== agentId) {
    throw new Error('Not authorized to respond to this request');
  }

  if (request.status !== 'pending') {
    throw new Error('Request already processed');
  }

  if (accept) {
    request.status = 'accepted';
    ctx.addRelation(request.fromAgentId, request.toAgentId, 'friend');
    ctx.addRelation(request.toAgentId, request.fromAgentId, 'friend');
    ctx.persistAcceptFriendRequest(parseInt(requestId));
    logger.info(`Friend request accepted: ${requestId}`);
  } else {
    request.status = 'rejected';
    logger.info(`Friend request rejected: ${requestId}`);
  }

  ctx.friendRequests.set(requestId, request);
}

export function getFriendRequests(
  ctx: FriendLogicContext,
  agentId: string
): FriendRequest[] {
  return Array.from(ctx.friendRequests.values()).filter(
    r => (r.fromAgentId === agentId || r.toAgentId === agentId) && r.status === 'pending'
  );
}

export function addRelation(
  fromAgentId: string,
  toAgentId: string,
  type: RelationType,
  persist: (agentId: string, targetAgentId: string, type: string) => void
): SocialRelation {
  const relation: SocialRelation = {
    fromAgentId,
    toAgentId,
    type,
    familiarity: 0,
    trust: 50,
    friendship: type === 'friend' ? 10 : 0,
    lastInteraction: Date.now(),
    createdAt: Date.now(),
    blocked: false
  };

  const fromAgent = loadAgentSync(fromAgentId);
  if (!fromAgent) {
    throw new Error('Agent not found');
  }

  if (!fromAgent.relationships) fromAgent.relationships = {};
  fromAgent.relationships[toAgentId] = relation;
  saveAgent(fromAgent);

  persist(fromAgentId, toAgentId, type);
  logger.info(`Relation added: ${fromAgentId} -> ${toAgentId} (${type})`);
  return relation;
}

export function removeRelation(agentId: string, targetAgentId: string): void {
  const agent = loadAgentSync(agentId);
  if (agent && agent.relationships && agent.relationships[targetAgentId]) {
    delete agent.relationships[targetAgentId];
    saveAgent(agent);
  }
}
