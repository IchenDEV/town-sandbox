import type { Message } from '../../types';

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export function createBroadcastMessage(agentId: string, content: string, timestamp: number): Message {
  return {
    id: generateId(),
    from: agentId,
    to: null,
    content,
    timestamp
  };
}

export function createPrivateMessage(fromAgentId: string, toAgentId: string, content: string, timestamp: number): Message {
  return {
    id: generateId(),
    from: fromAgentId,
    to: toAgentId,
    content,
    timestamp
  };
}

export function addToMessageCache(messages: Message[], message: Message, maxSize: number): void {
  messages.push(message);
  if (messages.length > maxSize) {
    messages.splice(0, messages.length - maxSize);
  }
}

