import { Message } from '../../types';

type DbMessageRow = Record<string, unknown>;

function getRowValue<T>(row: DbMessageRow, camelKey: string, snakeKey: string): T | undefined {
  return (row[camelKey] ?? row[snakeKey]) as T | undefined;
}

function toTimestamp(value: unknown): number {
  if (!value) return Date.now();
  const timestamp = new Date(value as string | Date).getTime();
  return Number.isFinite(timestamp) ? timestamp : Date.now();
}

export function formatDbMessageRow(row: DbMessageRow): Message | null {
  const from = getRowValue<string>(row, 'senderId', 'sender_id');
  const content = typeof row.content === 'string' ? row.content : undefined;

  if (!from || !content) return null;

  const to = getRowValue<string | null>(row, 'receiverId', 'receiver_id') || null;

  return {
    id: String(row.id),
    from,
    to,
    content,
    timestamp: toTimestamp(getRowValue(row, 'createdAt', 'created_at')),
  };
}
