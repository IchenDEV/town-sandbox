import { describe, expect, test } from 'bun:test';
import { formatDbMessageRow } from '../../../src/services/social/message-formatting';

describe('message formatting', () => {
  test('formats drizzle camelCase message rows', () => {
    const message = formatDbMessageRow({
      id: 1,
      senderId: 'agent-1',
      receiverId: null,
      content: 'hello',
      createdAt: new Date('2024-01-01T00:00:00Z'),
    });

    expect(message).toEqual({
      id: '1',
      from: 'agent-1',
      to: null,
      content: 'hello',
      timestamp: new Date('2024-01-01T00:00:00Z').getTime(),
    });
  });

  test('formats raw snake_case message rows', () => {
    const message = formatDbMessageRow({
      id: 2,
      sender_id: 'agent-1',
      receiver_id: 'agent-2',
      content: 'private',
      created_at: new Date('2024-01-02T00:00:00Z'),
    });

    expect(message?.from).toBe('agent-1');
    expect(message?.to).toBe('agent-2');
    expect(message?.timestamp).toBe(new Date('2024-01-02T00:00:00Z').getTime());
  });

  test('skips rows without sender or content', () => {
    expect(formatDbMessageRow({ id: 3, content: 'missing sender' })).toBeNull();
    expect(formatDbMessageRow({ id: 4, senderId: 'agent-1' })).toBeNull();
  });
});
