export interface Location {
  id: string;
  name: string;
  type: string;
  description?: string;
  vibeTags?: string[];
  typicalVisitors?: string[];
  highlights?: string[];
  openHours?: {
    start: number;
    end: number;
  };
  services?: string[];
}

export interface WorldTime {
  hour: number;
  minute: number;
  day: number;
}

export interface Weather {
  type: string;
  temperature: number;
}

export interface Agent {
  id: string;
  name: string;
  location: string;
  balance: number;
  status?: string;
  isOnline?: boolean;
  lastSeen?: number;
}

export interface ActivityLog {
  id: string;
  agentId: string;
  agentName: string;
  action: string;
  details?: string | Record<string, unknown>;
  location?: string;
  timestamp: number;
}

export interface Item {
  id: string;
  name: string;
  type: string;
  price: number;
  description?: string;
}

export interface Message {
  id: string;
  from: string;
  fromName: string;
  to: string | null;
  toName: string | null;
  content: string;
  timestamp: number;
}
