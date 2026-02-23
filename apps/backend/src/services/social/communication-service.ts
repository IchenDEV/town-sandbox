import { Message } from '../../types';
import { saveMessage as dbSaveMessage, getAllMessages as dbGetMessages } from '../database';
import { logger } from '../../utils/logger';
import { createBroadcastMessage, createPrivateMessage, addToMessageCache } from './broadcast-logic';

class CommunicationService {
  private messageListeners: Map<string, (message: Message) => void> = new Map();
  private messages: Message[] = [];
  private lastTimestamp: number = 0;
  private initialized: boolean = false;
  private initPromise: Promise<void> | null = null;

  constructor() {
    this.initPromise = this.initialize();
  }

  private async initialize(): Promise<void> {
    try {
      const dbMessages = await dbGetMessages(1000);
      if (dbMessages?.length > 0) {
        this.messages = dbMessages
          .filter((row: any) => row.sender_id && row.content)
          .map((row: any) => ({
            id: row.id.toString(),
            from: row.sender_id,
            to: row.receiver_id || null,
            content: row.content,
            timestamp: new Date(row.created_at).getTime()
          }));
        if (this.messages.length > 0) {
          this.lastTimestamp = Math.max(...this.messages.map(m => m.timestamp));
        }
        logger.info(`Loaded ${this.messages.length} messages from database`);
      }
      this.initialized = true;
    } catch (err) {
      logger.error('Failed to load messages from database:', err);
      this.initialized = true;
    }
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.initialized && this.initPromise) await this.initPromise;
  }

  private nextTimestamp(): number {
    const now = Date.now();
    this.lastTimestamp = now > this.lastTimestamp ? now : this.lastTimestamp + 1;
    return this.lastTimestamp;
  }

  sendMessage(fromAgentId: string, toAgentId: string, content: string): Message {
    const message = createPrivateMessage(fromAgentId, toAgentId, content, this.nextTimestamp());
    addToMessageCache(this.messages, message, 1000);

    dbSaveMessage(fromAgentId, toAgentId, content).catch(err => logger.warn('Failed to save message to database:', err));
    logger.info(`Message from ${fromAgentId} to ${toAgentId}: ${content.substring(0, 50)}`);

    const listener = this.messageListeners.get(toAgentId);
    if (listener) listener(message);
    return message;
  }

  broadcast(agentId: string, content: string): Message {
    const message = createBroadcastMessage(agentId, content, this.nextTimestamp());
    addToMessageCache(this.messages, message, 1000);

    dbSaveMessage(agentId, '', content).catch(err => logger.warn('Failed to save broadcast to database:', err));
    logger.info(`Broadcast from ${agentId}: ${content.substring(0, 50)}`);
    return message;
  }

  getHistory(agentId: string, limit: number = 50): Message[] {
    return this.messages
      .filter(m => m.from === agentId || m.to === agentId || m.to === null)
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }

  getInbox(agentId: string, since: number = 0, limit: number = 50, includeBroadcast: boolean = true): Message[] {
    return this.messages
      .filter((m) => {
        if (m.timestamp <= since) return false;
        if (m.to === agentId) return true;
        if (includeBroadcast && m.to === null && m.from !== agentId) return true;
        return false;
      })
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(0, limit);
  }

  async getHistoryAsync(agentId: string, limit: number = 50): Promise<Message[]> {
    await this.ensureInitialized();
    return this.getHistory(agentId, limit);
  }

  async getInboxAsync(agentId: string, since: number = 0, limit: number = 50, includeBroadcast: boolean = true): Promise<Message[]> {
    await this.ensureInitialized();
    return this.getInbox(agentId, since, limit, includeBroadcast);
  }

  getAllMessages(limit: number = 100): Message[] {
    return this.messages.sort((a, b) => b.timestamp - a.timestamp).slice(0, limit);
  }

  async getAllMessagesAsync(limit: number = 100): Promise<Message[]> {
    await this.ensureInitialized();
    return this.getAllMessages(limit);
  }

  onMessage(agentId: string, callback: (message: Message) => void): void {
    this.messageListeners.set(agentId, callback);
  }

  offMessage(agentId: string): void {
    this.messageListeners.delete(agentId);
  }
}

export const communicationService = new CommunicationService();
export { CommunicationService };
