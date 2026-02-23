import { SocialRelation, RelationType } from '../../types';
import { logger } from '../../utils/logger';
import { sendFriendRequest as dbSendFriendRequest, getFriendRequests as dbGetFriendRequests, acceptFriendRequest as dbAcceptFriendRequest, addSocialRelation as dbAddSocialRelation, removeSocialRelation as dbRemoveSocialRelation, SendFriendRequestFn, GetFriendRequestsFn, AcceptFriendRequestFn, AddSocialRelationFn, RemoveSocialRelationFn } from '../database';
import * as friendLogic from './friend-logic';
import * as reputationLogic from './reputation-logic';

export type DatabaseService = {
  sendFriendRequest: SendFriendRequestFn;
  getFriendRequests: GetFriendRequestsFn;
  acceptFriendRequest: AcceptFriendRequestFn;
  addSocialRelation: AddSocialRelationFn;
  removeSocialRelation: RemoveSocialRelationFn;
};

const defaultDatabaseService: DatabaseService = {
  sendFriendRequest: dbSendFriendRequest,
  getFriendRequests: dbGetFriendRequests,
  acceptFriendRequest: dbAcceptFriendRequest,
  addSocialRelation: dbAddSocialRelation,
  removeSocialRelation: dbRemoveSocialRelation
};

class SocialService {
  private friendRequests: Map<string, import('../../types').FriendRequest> = new Map();
  private onlineAgents: Set<string> = new Set();
  private dbService: DatabaseService;

  constructor(dbService: DatabaseService = defaultDatabaseService) {
    this.dbService = dbService;
    logger.info('SocialService initialized');
  }

  private getFriendLogicContext(): friendLogic.FriendLogicContext {
    return {
      friendRequests: this.friendRequests,
      getRelation: (a, b) => reputationLogic.getRelation(a, b),
      addRelation: (a, b, t) => this.addRelation(a, b, t),
      persistFriendRequest: (a, b) => this.dbService.sendFriendRequest(a, b).catch(err =>
        logger.warn('Failed to persist friend request to database:', err)
      ),
      persistAcceptFriendRequest: (id) => this.dbService.acceptFriendRequest(id).catch(err =>
        logger.warn('Failed to persist friend request acceptance to database:', err)
      )
    };
  }

  setAgentOnline(agentId: string): void {
    this.onlineAgents.add(agentId);
  }

  setAgentOffline(agentId: string): void {
    this.onlineAgents.delete(agentId);
  }

  isAgentOnline(agentId: string): boolean {
    return this.onlineAgents.has(agentId);
  }

  sendFriendRequest(fromAgentId: string, toAgentId: string, message?: string) {
    return friendLogic.sendFriendRequest(this.getFriendLogicContext(), fromAgentId, toAgentId, message);
  }

  respondFriendRequest(requestId: string, agentId: string, accept: boolean): void {
    friendLogic.respondFriendRequest(this.getFriendLogicContext(), requestId, agentId, accept);
  }

  getFriendRequests(agentId: string) {
    return friendLogic.getFriendRequests(this.getFriendLogicContext(), agentId);
  }

  addRelation(fromAgentId: string, toAgentId: string, type: RelationType): SocialRelation {
    return friendLogic.addRelation(fromAgentId, toAgentId, type, (a, t, ty) =>
      this.dbService.addSocialRelation(a, t, ty).catch(err =>
        logger.warn('Failed to persist social relation to database:', err)
      )
    );
  }

  getRelation(agentId: string, targetAgentId: string): SocialRelation | null {
    return reputationLogic.getRelation(agentId, targetAgentId);
  }

  getFriends(agentId: string): SocialRelation[] {
    return reputationLogic.getFriends(agentId);
  }

  getBlockedUsers(agentId: string): SocialRelation[] {
    return reputationLogic.getBlockedUsers(agentId);
  }

  blockUser(agentId: string, targetAgentId: string): void {
    reputationLogic.blockUser(
      agentId,
      targetAgentId,
      reputationLogic.getRelation,
      (a, t, ty) => this.addRelation(a, t, ty as RelationType),
      (a, t, ty) => this.dbService.addSocialRelation(a, t, ty).catch(err =>
        logger.warn('Failed to persist block to database:', err)
      )
    );
  }

  unblockUser(agentId: string, targetAgentId: string): void {
    reputationLogic.unblockUser(agentId, targetAgentId, reputationLogic.getRelation);
  }

  removeFriend(agentId: string, targetAgentId: string): void {
    friendLogic.removeRelation(agentId, targetAgentId);
    friendLogic.removeRelation(targetAgentId, agentId);

    this.dbService.removeSocialRelation(agentId, targetAgentId, 'friend').catch(err =>
      logger.warn('Failed to persist friend removal to database:', err)
    );
    this.dbService.removeSocialRelation(targetAgentId, agentId, 'friend').catch(err =>
      logger.warn('Failed to persist friend removal to database:', err)
    );

    logger.info(`Friend removed: ${agentId} and ${targetAgentId}`);
  }

  updateRelation(agentId: string, targetAgentId: string, delta: Partial<SocialRelation>): void {
    reputationLogic.updateRelation(agentId, targetAgentId, delta, reputationLogic.getRelation);
  }

  sendGift(agentId: string, targetAgentId: string, message?: string): void {
    this.updateRelation(agentId, targetAgentId, {
      familiarity: 5,
      friendship: 3,
      trust: 2
    });
    this.updateRelation(targetAgentId, agentId, {
      familiarity: 3,
      friendship: 2
    });
    logger.info(`Gift sent from ${agentId} to ${targetAgentId}`);
  }
}

export const socialService = new SocialService();
export { SocialService, type DatabaseService as SocialDatabaseService };
