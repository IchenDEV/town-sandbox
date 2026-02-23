import * as fs from 'fs';
import * as path from 'path';
import { ApiKeyData, ApiKey, Message } from '../types';
import { logger } from '../utils/logger';
import {
  saveMessage as dbSaveMessage,
  getAllMessages as dbGetAllMessages,
  getApiKey as dbGetApiKey,
} from '../services/database';
import { LEGACY_AGENTS_DIR } from './shared';

export function loadApiKeys(): ApiKeyData {
  logger.warn('loadApiKeys() is deprecated. API keys are stored in database only.');
  return { keys: [] };
}

export function saveApiKeys(_data: ApiKeyData): void {
  logger.warn('saveApiKeys() is deprecated. API keys are stored in database only.');
}

export async function findApiKey(key: string): Promise<ApiKey | null> {
  const result = await dbGetApiKey(key);
  if (!result) {
    return null;
  }
  return {
    key: result.key,
    agentId: result.agentId!,
    agentName: result.agentName!,
  };
}

export async function loadMessages(): Promise<Message[]> {
  const dbMessages = await dbGetAllMessages(1000);
  return dbMessages.map((row: any) => ({
    id: row.id.toString(),
    from: row.senderId,
    to: row.receiverId,
    content: row.content,
    timestamp: new Date(row.createdAt).getTime(),
  }));
}

export function loadMessagesSync(): Message[] {
  logger.warn('loadMessagesSync() is deprecated. Messages are stored in database only.');
  return [];
}

export function saveMessages(_messages: Message[]): void {
  logger.warn('saveMessages() is deprecated. Messages are stored in database only.');
}

export function addMessage(message: Message): void {
  if (!message.to) {
    return;
  }
  dbSaveMessage(message.from, message.to, message.content).catch((err) =>
    logger.error('Failed to save message to database:', err),
  );
}

export function cleanupLegacyAgentFile(agentId: string): void {
  const legacyFile = path.join(LEGACY_AGENTS_DIR, `${agentId}.json`);
  if (!fs.existsSync(legacyFile)) {
    return;
  }
  try {
    fs.unlinkSync(legacyFile);
    logger.info(`Deleted legacy agent file: ${legacyFile}`);
  } catch (error) {
    logger.warn(`Failed to delete legacy agent file for ${agentId}:`, error);
  }
}
