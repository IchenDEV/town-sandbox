export interface ActivityLogEntry {
  id: string;
  timestamp: number;
  agentId: string;
  agentName: string;
  action: string;
  location?: string;
  details?: string | Record<string, unknown>;
  target?: string;
}

type DbLogRow = Record<string, unknown>;

function getRowValue<T>(row: DbLogRow, camelKey: string, snakeKey: string): T | undefined {
  return (row[camelKey] ?? row[snakeKey]) as T | undefined;
}

function toTimestamp(value: unknown): number {
  if (!value) return Date.now();
  const timestamp = new Date(value as string | Date).getTime();
  return Number.isFinite(timestamp) ? timestamp : Date.now();
}

function getDetails(details: unknown): ActivityLogEntry['details'] {
  if (!details || typeof details !== 'object') return details as ActivityLogEntry['details'];
  const detailMap = details as Record<string, unknown>;
  return (detailMap.details as ActivityLogEntry['details']) || detailMap;
}

function getDetailField(details: unknown, field: string): string | undefined {
  if (!details || typeof details !== 'object') return undefined;
  const value = (details as Record<string, unknown>)[field];
  return typeof value === 'string' ? value : undefined;
}

export function formatDbRowToEntry(row: DbLogRow): ActivityLogEntry {
  const details = row.details;

  return {
    id: `db_${row.id}`,
    timestamp: toTimestamp(getRowValue(row, 'createdAt', 'created_at')),
    agentId: getRowValue(row, 'agentId', 'agent_id') || 'system',
    agentName: getRowValue(row, 'agentName', 'agent_name') || 'System',
    action: String(row.action || ''),
    details: getDetails(details),
    location: getDetailField(details, 'location'),
    target: getDetailField(details, 'target')
  };
}
