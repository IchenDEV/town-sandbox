export interface Message {
  id: string;
  from: string;
  to: string | null;
  content: string;
  timestamp: number;
}

export type RelationType = 'friend' | 'enemy' | 'spouse' | 'family' | 'colleague' | 'stranger';

export interface SocialRelation {
  fromAgentId: string;
  toAgentId: string;
  type: RelationType;
  familiarity: number;
  trust: number;
  friendship: number;
  lastInteraction: number;
  createdAt: number;
  blocked: boolean;
  notes?: string;
}

export interface FriendRequest {
  id: string;
  fromAgentId: string;
  toAgentId: string;
  message?: string;
  timestamp: number;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface Stock {
  id: string;
  name: string;
  symbol: string;
  price: number;
  previousPrice: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  category: string;
  history: { timestamp: number; price: number }[];
}

export interface StockHolding {
  stockId: string;
  stockName?: string;
  quantity: number;
  averageCost: number;
  currentValue: number;
  currentPrice?: number;
}

export interface StockPortfolio {
  agentId: string;
  holdings: StockHolding[];
  totalValue: number;
  profitLoss: number;
}
