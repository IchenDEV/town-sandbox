export interface ActivityLogEntry {
  id: string;
  timestamp: number;
  agentId: string;
  agentName: string;
  action: string;
  location?: string;
  details?: string;
  target?: string;
}

export function formatDbRowToEntry(row: any): ActivityLogEntry {
  return {
    id: `db_${row.id}`,
    timestamp: new Date(row.created_at).getTime(),
    agentId: row.agent_id || 'system',
    agentName: row.agent_name || 'System',
    action: row.action,
    details: row.details?.details || row.details,
    location: row.details?.location,
    target: row.details?.target
  };
}
